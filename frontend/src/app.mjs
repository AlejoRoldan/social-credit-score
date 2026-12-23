import {
  amounts, applicant, checkCost, contributionLimit, countConfirmed, createDemoState, getApplicationStatus, getInbox,
  getDisbursementAuthorization, getInstallmentReminder, getRecordedDisbursement, getSupportStatus, inviteSupporter,
  isStoredDemoState, loanDetails, minimumSupporters, reasons,
  pauseForMeeting, recordInstallmentIntention, recordVote, respondToInvitation, resumeAfterMeeting, submitApplication,
  submitRevision, supporters, terms, updateDraft,
} from '../../backend/domain/demo-state.mjs';
import { assess, catalog, colombiaDay, inPeriod, unavailable } from '../../backend/domain/credit-engine-state.mjs';
import {
  canViewFinance, getDisbursementStatus, getFinanceDashboard, registerDisbursement, restoreFinance,
} from '../../backend/domain/finance-state.mjs';
import {
  getInstallmentCase, installmentSupporters, simulateInstallmentContribution, voteOnInstallmentReserve,
} from '../../backend/domain/installment-state.mjs';
import {
  canViewProject, confirmProjectTransfer, getProjectCase, submitProjectProposal, validateProjectProposal, voteOnProject,
} from '../../backend/domain/project-state.mjs';
import { getCircleScore, getOwnScore, scoreComparisonExamples } from '../../backend/domain/score-state.mjs';
import { educationModule } from '../../backend/domain/education-content.mjs';
import { getEducationProgress, submitEducationAttempt } from '../../backend/domain/education-state.mjs';
import { getLoanAccount, getPlanHelp, helpReasons, payNextInstallment, requestLoanHelp, requestPlanHelp } from '../../backend/domain/loan-account-state.mjs';
import {
  availableForPlanDate, getPaymentPlan, maxPlanAmountCop, paymentPlanStartDate, updatePaymentPlan,
} from '../../backend/domain/payment-plan-state.mjs';
import { getPlanComparison, planComparisonScenarios, selectPlanComparisonScenario } from '../../backend/domain/plan-comparison-state.mjs';

const circleExercise = new URLSearchParams(location.search).get('ejercicio') === 'circulo';
const sessionSuffix = circleExercise ? '-ejercicio-circulo' : '';
const storageKey = `credito-comunitario-hu-1-1${sessionSuffix}`;
const presentationKey = `credito-comunitario-hu-2-2${sessionSuffix}`;
const currency = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('es-CO', { style: 'percent', minimumFractionDigits: 2, maximumFractionDigits: 3 });
let today = colombiaDay();
const money = (amount) => `$${currency.format(amount)} COP`;
const reminderDate = new Intl.DateTimeFormat('es-CO', { dateStyle: 'long', timeZone: 'UTC' });
const reminderNextSteps = {
  'plan-to-pay': 'Aparta el importe antes del vencimiento.',
  'need-to-talk': 'Anota lo que necesitas conversar sobre la cuota.',
};
const statusText = {
  confirmed: 'Confirmado',
  excluded: 'Fuera de la versión vigente',
  pending: 'Invitación pendiente',
  declined: 'Respaldo rechazado',
  uninvited: 'Sin invitación',
};
const votingStatus = {
  review: 'En revisión',
  meeting: 'Pendiente de reunión',
  approved: 'Aprobada por el grupo',
  rejected: 'Rechazada',
};

const byId = (id) => document.getElementById(id);
const unsavedStorageWarnings = new WeakMap();
const profile = byId('profile');
const demoControls = profile.closest('.demo-controls');
const draftForm = byId('draft-form');
const projectForm = byId('project-form');
const inviteForm = byId('invite-form');
const invitee = byId('invitee');
const responseForm = byId('response-form');
const navigation = byId('navigation');
const planEditor = byId('plan-editor');
const planForm = byId('payment-plan-form');
const planInputs = planForm.querySelectorAll('input');
const planViews = ['payment-plan', 'plan-comparison', 'plan-help', 'plan-orientation'];
const comparisonScenario = byId('plan-comparison-scenario');
const openPlanComparison = byId('open-plan-comparison');
const planActions = openPlanComparison.parentElement;
const planHelpForm = byId('plan-help-form');
const planHelpOpeners = [...document.querySelectorAll('[data-plan-help]')];
const orientationOpeners = [...document.querySelectorAll('[data-plan-orientation]')];
const defaultPlanHelpOpener = byId('open-plan-help');
const defaultOrientationOpener = byId('open-plan-orientation');
let returnFromPlanHelp = defaultPlanHelpOpener;
let returnFromOrientation = defaultOrientationOpener;
const installmentReminder = byId('installment-reminder');
const paymentDialog = byId('payment-dialog');
const helpForm = byId('account-help-form');
const educationForm = byId('education-form');
const sections = document.querySelectorAll('main section');
const applicantViews = ['needs', 'circle', 'review', 'success'];
const guidedVoter = installmentSupporters.at(-1);
const initialState = createDemoState();
if (circleExercise) initialState.circle = {};
const normalState = loadSession(storageKey, initialState, isStoredDemoState);
const presentation = loadSession(presentationKey, {}, (value) => typeof value === 'object' && !Array.isArray(value));
if (!isStoredDemoState(presentation.guided)) delete presentation.guided;
let guided = Boolean(presentation.active && presentation.guided);
let state = guided ? presentation.guided : normalState;
let applicantView = 'needs';
let editingVersion = null;
let selectedVersion = null;
let installmentVariant = 'reserve';
let currentView;
let reviewedPayment;

function loadSession(key, fallback, isValid) {
  try {
    const value = JSON.parse(sessionStorage.getItem(key));
    return value !== null && isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function saveSession(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
    if (key === (guided ? presentationKey : storageKey)) {
      const warnings = unsavedStorageWarnings.get(state);
      if (warnings) for (const id of warnings.values()) byId(id).hidden = true;
      unsavedStorageWarnings.delete(state);
    }
    return true;
  } catch {
    return false;
  }
}

function saveState() {
  return guided ? saveSession(presentationKey, presentation) : saveSession(storageKey, normalState);
}

function rememberStorageWarnings(...ids) {
  const warnings = unsavedStorageWarnings.get(state) ?? new Map();
  for (const id of ids) warnings.set(`${profile.value}:${id}`, id);
  unsavedStorageWarnings.set(state, warnings);
}

function hasStorageWarning(id) {
  return unsavedStorageWarnings.get(state)?.has(`${profile.value}:${id}`) ?? false;
}

function saveNavigation() {
  const slot = guided ? 'guidedNavigation' : 'normalNavigation';
  presentation[slot] = {
    view: currentView, profileId: profile.value, selectedVersion, applicantView, installmentVariant,
    planHelpOpenerId: returnFromPlanHelp.id,
    orientationOpenerId: returnFromOrientation.id,
  };
  if (!guided) {
    if (editingVersion) {
      const form = new FormData(draftForm);
      presentation.normalRevision = { version: editingVersion, details: readDetails(form), electorate: form.getAll('electorate') };
    } else {
      delete presentation.normalRevision;
    }
  }
  presentation.active = guided;
  saveSession(presentationKey, presentation);
}

function createGuidedLoan() {
  const loan = createDemoState();
  respondToInvitation(loan, guidedVoter, 'confirmed');
  submitApplication(loan);
  for (const id of installmentSupporters.slice(0, -1)) recordVote(loan, id, 1, 1, 'approve');
  return loan;
}

function openJourney(useGuide, reset = false, moveFocus = true) {
  guided = useGuide;
  if (guided && (reset || !presentation.guided)) {
    presentation.guided = createGuidedLoan();
    presentation.guidedNavigation = { view: 'sheet', profileId: guidedVoter, selectedVersion: 1 };
  }
  state = guided ? presentation.guided : normalState;
  if (restoreFinance(state)) saveState();
  const saved = guided ? presentation.guidedNavigation : presentation.normalNavigation;
  profile.value = saved?.profileId ?? applicant.id;
  if (!profile.value) profile.value = applicant.id;
  applicantView = saved?.applicantView ?? 'needs';
  selectedVersion = saved?.selectedVersion ?? null;
  installmentVariant = saved?.installmentVariant === 'empty' ? 'empty' : 'reserve';
  returnFromPlanHelp = planHelpOpeners.find((button) => button.id === saved?.planHelpOpenerId) ?? defaultPlanHelpOpener;
  returnFromOrientation = orientationOpeners.find((button) => button.id === saved?.orientationOpenerId) ?? defaultOrientationOpener;
  editingVersion = null;
  draftForm.elements.amount.value = amounts.indexOf(state.draft.amount);
  draftForm.elements.weeks.value = terms.indexOf(state.draft.weeks);
  draftForm.elements.reason.value = state.draft.reason;
  draftForm.elements.zone.value = state.draft.zone;
  resetDraftForm();
  if (!guided && presentation.normalRevision) {
    const { version, details, electorate } = presentation.normalRevision;
    const current = getApplicationStatus(state, applicant.id);
    if (current && current.version === version && details && Array.isArray(electorate) && !getRecordedDisbursement(state)) {
      renderRevisionForm(version, details, electorate);
    }
  }
  byId('start-demo').hidden = guided;
  byId('start-demo').textContent = presentation.guided ? 'Continuar demo' : 'Iniciar demo';
  byId('reset-demo').hidden = !presentation.guided;
  byId('exit-demo').hidden = !guided;
  show(saved?.view ?? (state.sent ? applicantView : 'home'), moveFocus);
}

function announce(message) {
  byId('announcement').textContent = message;
}

function fillDetails(section, details) {
  const { withinLimit } = checkCost(details);
  const container = byId(section);
  const fields = {
    ...details,
    amount: money(details.amount),
    weeks: `${details.weeks} semanas`,
    firstDue: reminderDate.format(new Date(details.schedule[0].dueDate)),
    installment: money(details.installment),
    interest: money(details.interest),
    total: money(details.total),
    annualRate: percent.format(details.ea),
    cap: percent.format(details.cap),
    modality: catalog[details.segment].name,
    period: `${catalog.from} – ${catalog.until}`,
  };

  for (const field of container.querySelectorAll('[data-field]')) {
    field.textContent = fields[field.dataset.field];
  }

  const warning = container.querySelector('[data-cost-warning]');
  if (warning) {
    warning.hidden = withinLimit;
    warning.textContent = withinLimit ? '' : unavailable;
  }
}

function renderCircle() {
  const confirmed = countConfirmed(state);
  const missing = minimumSupporters - confirmed;
  byId('circle-title').textContent = missing > 0 ? 'Pendiente de respaldos' : 'Respaldos completos';
  byId('progress').textContent = missing > 0
    ? `${confirmed} de ${minimumSupporters} respaldos confirmados. ${missing === 1 ? 'Falta 1 respaldo.' : `Faltan ${missing} respaldos.`}`
    : `${confirmed} respaldos confirmados. Ya puedes revisar la solicitud.`;
  byId('review-button').disabled = missing > 0 || !inPeriod(today);
  byId('support-next').hidden = missing <= 0;
  byId('pending-hint').hidden = !supporters.some(({ id }) => getSupportStatus(state, id) === 'pending');

  const members = [];
  const available = [];
  for (const { id, name } of supporters) {
    const status = getSupportStatus(state, id);
    if (status === 'uninvited') {
      available.push(new Option(name, id));
    } else {
      const member = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = statusText[status];
      member.append(name, label);
      members.push(member);
    }
  }

  byId('circle-members').replaceChildren(...members);
  invitee.replaceChildren(...available);
  inviteForm.hidden = available.length === 0;
}

function renderSupport(status, currentNotice) {
  const explanation = {
    confirmed: currentNotice
      ? 'Aceptaste respaldar esta solicitud. Ya puedes consultar la ficha vigente.'
      : `Aceptaste respaldar esta solicitud. Podrás votar cuando ${applicant.name} reúna los respaldos necesarios y envíe la ficha.`,
    excluded: 'Tu perfil está fuera del grupo habilitado para votar en la versión vigente. En la bandeja puedes consultar las fichas anteriores que recibiste.',
    pending: '',
    declined: 'Rechazaste el respaldo. Tu respuesta no cuenta para el mínimo de respaldos.',
    uninvited: `${applicant.name} aún no te ha invitado a respaldar esta solicitud.`,
  };

  for (const label of document.querySelectorAll('[data-support-status]')) {
    label.textContent = statusText[status];
  }
  const canRespond = status === 'pending' && !state.sent;
  byId('commitment').hidden = status !== 'confirmed' && !canRespond;
  byId('commitment').querySelector('[data-limit]').textContent = money(contributionLimit);
  byId('support-explanation').textContent = explanation[status];
  responseForm.hidden = !canRespond;
  byId('open-current-sheet').hidden = !currentNotice;
  if (status === 'pending' && state.sent) {
    byId('support-explanation').textContent = 'La solicitud ya se envió a quienes habían confirmado.';
  }
}

function voteProgress({ approvals, rejections, electorateSize }) {
  return `${approvals + rejections} de ${electorateSize} votos · ${approvals} a favor · ${rejections} en contra`;
}

function ownDecision({ decision }) {
  if (decision === 'approve') return 'Votaste a favor.';
  if (decision === 'reject') return 'Votaste en contra.';
  return 'Sin voto de tu perfil en esta ronda.';
}

function renderReminderIntention(intention) {
  for (const button of installmentReminder.querySelectorAll('[data-intention]')) {
    button.setAttribute('aria-pressed', String(button.dataset.intention === intention));
  }
  installmentReminder.querySelector('[data-reminder-next-step]').textContent = reminderNextSteps[intention] ?? '';
}

function renderInstallmentReminder(reminder, account) {
  installmentReminder.replaceChildren();
  if (!reminder || !account?.next) return;

  const { next, helpReason } = account;
  const content = byId('installment-reminder-template').content.cloneNode(true);
  const time = content.querySelector('time');
  time.dateTime = next.dueDate;
  time.textContent = reminderDate.format(new Date(next.dueDate));
  content.querySelector('[data-reminder-amount]').textContent = money(next.amountCop);
  content.querySelector('[data-reminder-help-status]').hidden = !helpReason;
  installmentReminder.append(content);
  renderReminderIntention(reminder.intention);
}

function renderApplicantStatus() {
  const { version, round, cost, application } = getApplicationStatus(state, applicant.id);
  const disbursement = getDisbursementStatus(state);
  const recorded = Boolean(disbursement.movement);
  const votesMissing = round.electorateSize - round.approvals - round.rejections;
  const blocked = round.status === 'approved' &&
    ['cost-limit', 'insufficient-credit'].includes(disbursement.status);
  byId('success-title').textContent = recorded ? 'Desembolso simulado registrado'
    : blocked ? 'Desembolso bloqueado'
      : {
        review: 'Solicitud pendiente de votos',
        meeting: 'Solicitud pendiente de reunión',
        approved: 'Solicitud aprobada',
        rejected: 'Solicitud rechazada',
      }[round.status];
  byId('applicant-version').textContent = `Versión ${version} · Ronda ${round.number}`;
  byId('applicant-status').textContent = votingStatus[round.status];
  byId('applicant-votes').textContent = voteProgress(round);
  byId('applicant-decision').textContent = {
    review: votesMissing === 1
      ? 'Falta 1 voto. La persona que falta debe abrir la ficha y votar.'
      : `Faltan ${votesMissing} votos. Las personas que faltan deben abrir la ficha y votar.`,
    meeting: 'El grupo debe reunirse y retomar la votación desde la ficha para abrir una nueva ronda.',
    approved: 'El grupo aprobó la solicitud por unanimidad.',
    rejected: 'El grupo completó la votación con al menos un voto en contra. Puedes preparar una nueva versión para que el grupo vuelva a decidir.',
  }[round.status];

  const { withinLimit } = cost;
  const disbursementStatus = {
    recorded: 'Desembolso simulado registrado',
    authorized: 'Habilitado',
    'cost-limit': 'Bloqueado por costo',
    'insufficient-credit': 'Bloqueado por saldo insuficiente en el presupuesto de créditos',
  }[disbursement.status];
  const disbursementLabel = round.status === 'approved' ? disbursementStatus
    : round.status === 'rejected' ? 'Bloqueado por la decisión del grupo' : 'Pendiente de aprobación del grupo';
  byId('applicant-disbursement').textContent = disbursementLabel;
  byId('step-approval').textContent = votingStatus[round.status];
  byId('step-disbursement').textContent = disbursementLabel;
  byId('step-approval').setAttribute('aria-current', round.status === 'approved' ? 'false' : 'step');
  byId('step-disbursement').setAttribute('aria-current', round.status === 'approved' ? 'step' : 'false');
  const amount = byId('applicant-disbursement-amount');
  amount.hidden = !recorded;
  amount.textContent = recorded ? money(disbursement.movement.principalCop) : '';
  const next = byId('applicant-disbursement-next');
  next.hidden = !blocked;
  next.textContent = '';
  if (blocked) {
    next.textContent = unavailable;
    if (disbursement.status === 'insufficient-credit') {
      const available = getFinanceDashboard(state, applicant.id).budget.creditCop;
      next.textContent = `La solicitud es de ${money(application.amount)} y el presupuesto dispone de ${money(available)}. Puedes preparar una nueva versión con un monto dentro del saldo disponible.`;
    }
  }
  const edit = byId('edit-revision');
  edit.hidden = recorded || !inPeriod(today);
  edit.classList.toggle('secondary', !blocked && round.status !== 'rejected');
  byId('simulate-installment').hidden = !guided || !recorded;
  byId('open-account').hidden = !recorded;

  const comparison = `Tasa efectiva anual de la solicitud: ${percent.format(application.ea)}. Referencia: ${percent.format(application.cap)}.`;
  byId('applicant-cost').textContent = recorded || withinLimit ? comparison : unavailable;
}

function fillPaymentPlanForm(values) {
  planForm.reset();
  byId('plan-error').hidden = true;
  if (!values) return;
  for (const input of planInputs) {
    if (input.type === 'checkbox') input.checked = values[input.name];
    else input.value = values[input.name];
  }
}

function renderPaymentPlan(plan) {
  fillPaymentPlanForm(plan?.values);
  byId('plan-storage-note').hidden = !plan || !hasStorageWarning('plan-storage-note');
  byId('plan-essential-row').hidden = !plan?.essentialShortfallCop;
  const comparison = plan && getPlanComparison(state, profile.value);
  const prioritizeHelp = comparison?.alternative === null;
  openPlanComparison.classList.toggle('secondary', prioritizeHelp);
  defaultPlanHelpOpener.classList.toggle('secondary', !prioritizeHelp);
  const primaryAction = prioritizeHelp ? defaultPlanHelpOpener : openPlanComparison;
  if (planActions.firstElementChild !== primaryAction) planActions.prepend(primaryAction);
  const agreed = comparison?.active === 'alternative' ? comparison.alternative.payments[0] : null;
  const date = agreed?.date ?? plan?.values.installmentDate;
  const installment = agreed?.amountCop ?? plan?.values.installmentCop;
  const available = agreed ? availableForPlanDate(plan.values, date) : plan?.availableCop;
  const gap = plan && Math.max(0, installment - available);
  const scheduleStatus = byId('plan-schedule-status');
  scheduleStatus.textContent = agreed ? 'Primera cuota de la prórroga acordada.'
    : comparison?.active === null ? 'Esta cuota es la referencia de la oferta nueva.' : '';
  scheduleStatus.hidden = !scheduleStatus.textContent;
  const entries = {
    'plan-installment-gap': plan && money(gap),
    'plan-available': plan && money(available),
    'plan-essentials': plan && money(plan.essentialsCop),
    'plan-essential-gap': plan && money(plan.essentialShortfallCop),
    'plan-due-amount': plan && money(installment),
    'plan-due-date': plan && reminderDate.format(new Date(date)),
  };
  for (const [id, value] of Object.entries(entries)) byId(id).textContent = value ?? '';
  if (!plan) {
    planEditor.open = false;
    byId('plan-income-status').textContent = '';
    return;
  }

  const incomeDate = reminderDate.format(new Date(plan.values.incomeDate));
  const income = `El ingreso de ${money(plan.values.incomeCop)} del ${incomeDate}`;
  const statusText = {
    uncertain: 'está por confirmar. El cálculo usa solo dinero confirmado.',
    'after-due': 'está confirmado y llega después del vencimiento. Queda fuera de este cálculo.',
    included: 'está confirmado y se incluye en el cálculo.',
  };
  const incomeStatus = agreed && plan.values.incomeConfirmed && plan.values.incomeDate <= date ? 'included' : plan.incomeStatus;
  byId('plan-income-status').textContent = `${income} ${statusText[incomeStatus]}`;
}

function renderPlanTerms(list, terms) {
  list.replaceChildren();
  if (!terms) return;
  const { payments, interestCop, totalCop } = terms;
  const dueDates = payments.map(({ date }) => reminderDate.format(new Date(date)));
  const amounts = [...new Set(payments.map(({ amountCop }) => amountCop))].map(money);
  list.replaceChildren(...factRows([
    ['Cuota', amounts.join(' y ')],
    ['Frecuencia', payments.length === 1 ? 'Un pago' : 'Dos pagos semanales'],
    ['Interés total', money(interestCop)],
    ['Total a devolver', money(totalCop)],
    ['Fechas de pago', dueDates.join(' y ')],
    ['Último vencimiento', dueDates.at(-1)],
  ]));
}

function renderPlanComparison(comparison) {
  const { scenario, active, original, alternative } = comparison ?? {};
  comparisonScenario.value = scenario ?? 'pending';
  renderPlanTerms(byId('plan-original-terms'), original);
  renderPlanTerms(byId('plan-alternative-terms'), alternative);
  byId('plan-alternative').hidden = !alternative;
  byId('plan-comparison-storage-note').hidden = !comparison || !hasStorageWarning('plan-comparison-storage-note');
  const status = byId('plan-comparison-status');
  const difference = byId('plan-comparison-difference');
  const shortfall = byId('plan-comparison-shortfall');
  difference.hidden = !alternative;
  shortfall.hidden = !comparison;
  if (!comparison) {
    status.textContent = difference.textContent = shortfall.textContent = '';
    return;
  }
  status.textContent = !alternative ? active === null ? 'La oferta nueva carece de un plazo alternativo. Aún no hay un calendario vigente.'
    : 'No hay un plazo alternativo disponible. Siguen vigentes las condiciones originales.'
    : active === null ? 'Oferta nueva. Ninguna de estas opciones está vigente.'
      : active === 'alternative' ? 'Prórroga acordada. El calendario del plazo mayor está vigente en este caso.'
        : 'Solicitud de prórroga pendiente. El calendario original sigue vigente.';
  if (alternative) {
    const change = alternative.totalCop - original.totalCop;
    const reduction = original.payments[0].amountCop - alternative.payments[0].amountCop;
    difference.textContent = `La primera cuota baja ${money(reduction)}. ${change ? `El total aumenta ${money(change)}.` : 'El total a devolver es el mismo.'}`;
  } else difference.textContent = '';
  const describe = (label, terms) => terms.shortfallCop
    ? `${label}: faltan hasta ${money(terms.shortfallCop)} en las fechas de pago.`
    : `${label}: el presupuesto ingresado cubre los pagos.`;
  shortfall.textContent = [describe('Condiciones originales', original), alternative && describe('Plazo mayor', alternative)].filter(Boolean).join(' ');
}

function renderPlanHelp(reason) {
  planHelpForm.reset();
  planHelpForm.hidden = Boolean(reason);
  const status = byId('plan-help-status');
  status.hidden = !reason;
  status.textContent = reason ? `Solicitud de prueba registrada. Motivo: ${reason}.` : '';
  byId('plan-help-storage-note').hidden = !reason || !hasStorageWarning('plan-help-storage-note');
  byId('back-from-plan-help').textContent = reason ? 'Volver' : 'Cancelar y volver';
}

function renderLoanAccount(account) {
  const { next, outstandingCop, paidCount, installments, helpReason } = account;
  byId('account-next-label').textContent = next ? 'Próxima cuota' : 'Crédito pagado';
  byId('account-next-amount').textContent = money(next?.amountCop ?? 0);
  byId('account-next-date').textContent = next ? reminderDate.format(new Date(next.dueDate)) : 'Pagaste todas las cuotas de esta simulación.';
  byId('account-balance').textContent = money(outstandingCop);
  byId('payment-progress-label').textContent = `${paidCount} de ${installments.length} cuotas pagadas`;
  const progress = byId('payment-progress');
  progress.max = installments.length;
  progress.value = paidCount;
  byId('review-payment').hidden = !next;
  byId('account-installments').replaceChildren(...installments.map(({ number, dueDate, amountCop, paid, reference }) => {
    const row = document.createElement('li');
    const title = document.createElement('strong');
    title.textContent = `Cuota ${number} · ${money(amountCop)}`;
    const detail = document.createElement('span');
    const due = reminderDate.format(new Date(dueDate));
    detail.textContent = paid ? `Pagada · Vencía el ${due} · Comprobante ${reference}` : `Pendiente · Vence el ${due}`;
    row.append(title, detail);
    return row;
  }));
  const lastPayment = installments[paidCount - 1];
  const receipt = byId('payment-receipt');
  receipt.hidden = !lastPayment;
  receipt.textContent = lastPayment
    ? `Último pago simulado: cuota ${lastPayment.number} por ${money(lastPayment.amountCop)}. Comprobante ${lastPayment.reference}.` : '';
  helpForm.hidden = Boolean(helpReason) || !next;
  const status = byId('account-help-status');
  status.hidden = !helpReason;
  status.textContent = helpReason ? `Solicitud simulada registrada. Motivo: ${helpReason}.` : '';
  byId('account-help').hidden = !next && !helpReason;
}

function renderOwnScore(score, educationBonus = 0) {
  byId('own-score-value').textContent = score ? `${score.value} de 100` : '';
  byId('own-score-result').hidden = !score;
  byId('own-score-insufficient').hidden = Boolean(score);
  byId('own-score-compliance').textContent = score?.history.compliance ?? '';
  byId('own-score-commitments').textContent = score?.history.commitments ?? '';
  byId('own-score-membership').textContent = score?.history.membership ?? '';
  byId('own-education-bonus').hidden = educationBonus === 0;
  byId('own-education-bonus').textContent = educationBonus ? `+${educationBonus} por comprender capital e intereses · Bono educativo simulado` : '';
  byId('own-education-storage-note').hidden = !educationBonus || !hasStorageWarning('own-education-storage-note');
}

function renderEducation({ number, attemptId, example, last, bonus }, retry = false) {
  const { principal, payment, interest } = educationModule.practice;
  byId('education-practice').textContent = `Diana debe ${money(principal)} de capital y paga ${money(payment)}. Los ${money(interest)} van a intereses y ${money(payment - interest)} a capital. Quedan ${money(principal - (payment - interest))} de capital.`;
  educationForm.reset();
  educationForm.dataset.attemptId = attemptId;
  const showResult = Boolean(last && !retry);
  educationForm.hidden = showResult;
  byId('education-result').hidden = !showResult;
  byId('education-storage-note').hidden = !hasStorageWarning('education-storage-note');
  byId('education-retry').hidden = bonus > 0;
  byId('education-result-title').textContent = showResult ? bonus > 0 ? `Ganaste +${bonus} puntos educativos` : 'Revisa tus respuestas' : '';
  byId('education-result-attempt').textContent = showResult ? last.number === 1 ? 'Primer intento' : `Reintento ${last.number - 1}` : '';
  byId('education-capital-feedback').textContent = showResult && !last.capitalCorrect
    ? 'Resta del saldo solo la parte del pago que fue a capital. Puedes calcularla restando los intereses al pago.' : '';
  byId('education-cash-feedback').textContent = showResult && !last.cashCorrect
    ? 'Suma los pagos previstos y la nueva cuota. Compara ese total con el dinero disponible después de lo esencial.' : '';
  byId('education-attempt-number').textContent = number === 1 ? 'Primer intento' : `Reintento ${number - 1}`;
  byId('education-capital-case').textContent = `Diana debía ${money(example.principal)} de capital. Pagó ${money(example.payment)}. Del pago, ${money(example.interest)} fueron a intereses y el resto, a capital.`;
  byId('education-cash-case').textContent = `Después de reservar comida y transporte, Diana tiene ${money(example.available)} y otros pagos por ${money(example.other)} esa semana. Un nuevo préstamo cubriría un vencimiento anterior y añadiría una cuota de ${money(example.newPayment)} esa semana. Los otros pagos siguen pendientes.`;
}

function renderScoreComparison() {
  byId('score-comparison-cases').replaceChildren(...scoreComparisonExamples.map((example) => {
    const card = document.createElement('article');
    card.className = 'score-example score-content';
    const title = document.createElement('h2');
    title.textContent = `${example.label} · ${example.value}/100`;
    const facts = document.createElement('dl');
    facts.className = 'facts';
    facts.append(...factRows([
      ['Historial disponible', example.history],
      ['Cumplimiento observado', example.compliance],
      ['Monto solicitado para todo el préstamo', money(example.requestedCop)],
      ['Cuotas con vencimiento en las 10 semanas observadas', money(example.committedCop)],
      ['Pagos registrados en esas 10 semanas', money(example.paidCop)],
      ['Tiempo de vínculo', example.membership],
    ]));
    card.append(title, facts);
    return card;
  }));
}

function renderFinance(dashboard, score) {
  const { fund, budget } = dashboard ?? {};
  const figures = {
    'fund-interest': score?.interestCollectedCop,
    'fund-balance': fund?.balanceCop,
    'fund-reserve': fund?.reserveCop,
    'fund-commitments': fund?.commitmentsCop,
    'fund-available': score?.availableCop,
    'budget-credit': budget?.creditCop,
    'budget-platform': budget?.platformCop,
    'budget-staff': budget?.staffCop,
  };
  for (const [id, amount] of Object.entries(figures)) byId(id).textContent = amount == null ? '' : money(amount);
  byId('circle-score-value').textContent = score ? `${score.value} de 100` : '';
  byId('circle-score-compliance').textContent = score?.signals.compliance ?? '';
  byId('circle-score-commitments').textContent = score?.signals.commitments ?? '';
  byId('circle-score-membership').textContent = score?.signals.membership ?? '';
  byId('open-project').hidden = !canViewProject(profile.value);
}

function factRows(entries) {
  return entries.map(([label, text]) => {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    value.textContent = text;
    row.append(term, value);
    return row;
  });
}

function renderFacts(id, entries) {
  byId(id).replaceChildren(...factRows(entries.map(([label, amount]) => [label, money(amount)])));
}

function readProjectDraft() {
  return [projectForm.elements.purpose.value, projectForm.elements.amount.valueAsNumber];
}

function renderProjectValidation({ status, excessCop } = {}) {
  const error = byId('project-error');
  error.textContent = {
    'missing-purpose': 'Escribe la finalidad de la propuesta.',
    'invalid-amount': 'Ingresa un importe positivo en pesos enteros.',
    'exceeds-available': excessCop ? `El importe excede el disponible en ${money(excessCop)}.` : '',
    blocked: 'Este perfil no puede enviar una propuesta ahora.',
  }[status] ?? '';
  error.hidden = !error.textContent;
  projectForm.elements.purpose.setAttribute('aria-invalid', String(status === 'missing-purpose'));
  projectForm.elements.amount.setAttribute('aria-invalid', String(['invalid-amount', 'exceeds-available'].includes(status)));
}

function validateProjectDraft() {
  const amount = projectForm.elements.amount;
  renderProjectValidation(amount.value || amount.validity.badInput ? validateProjectProposal(state, ...readProjectDraft()) : undefined);
}

function renderProjectProposal(proposal) {
  const heading = document.createElement('h2');
  heading.textContent = `Propuesta ${proposal.id}`;
  const purpose = document.createElement('p');
  purpose.textContent = proposal.purpose;
  const amount = document.createElement('strong');
  amount.textContent = money(proposal.amountCop);
  const roster = document.createElement('ul');
  roster.className = 'member-list';
  roster.setAttribute('aria-label', 'Padrón y votos de la propuesta');
  for (const id of proposal.electorate) {
    const item = document.createElement('li');
    const vote = document.createElement('span');
    vote.textContent = { approve: 'A favor', reject: 'En contra' }[proposal.votes[id]] ?? 'Sin votar';
    item.append(supporters.find(({ id: supporterId }) => supporterId === id).name, vote);
    roster.append(item);
  }
  return [heading, purpose, amount, roster];
}

function renderProject() {
  const example = getProjectCase(state, profile.value);
  byId('project-content').hidden = !example;
  byId('project-denied').hidden = Boolean(example);
  if (!example) return;

  const { fund, current, history, canPropose, canVote, canConfirm } = example;
  renderFacts('project-balances', [
    ['Saldo', fund.balanceCop], ['Reserva', fund.reserveCop],
    ['Compromisos', fund.commitmentsCop], ['Disponible para proyectos', fund.availableCop],
  ]);
  byId('project-status').textContent = current ? {
    waiting: `${current.approvals} de ${current.electorate.length} votos a favor. El giro requiere unanimidad.`,
    rejected: 'Hubo un voto en contra. El giro quedó bloqueado y el grupo puede enviar otra propuesta.',
    approved: current.amountCop <= fund.availableCop
      ? 'El grupo aprobó la propuesta por unanimidad. Falta confirmar el giro.'
      : 'El grupo aprobó la propuesta por unanimidad. El giro quedó bloqueado por saldo insuficiente.',
    recorded: `Giro de ${money(current.movement?.amountCop ?? current.amountCop)} registrado para la propuesta ${current.id}.`,
  }[current.status] : 'El grupo artístico puede proponer un gasto con el saldo disponible.';
  const sheet = byId('project-current');
  sheet.hidden = !current;
  sheet.replaceChildren(...(current ? renderProjectProposal(current) : []));

  const voteActions = byId('project-vote-actions');
  voteActions.hidden = !canVote;
  voteActions.dataset.proposalId = current?.id ?? '';
  const confirm = byId('project-confirm');
  confirm.hidden = !canConfirm;
  confirm.dataset.proposalId = current?.id ?? '';
  confirm.textContent = canConfirm ? `Confirmar giro de ${money(current.amountCop)}` : '';
  projectForm.hidden = !canPropose;
  if (canPropose) validateProjectDraft();

  byId('project-history').hidden = history.length === 0;
  byId('project-history-list').replaceChildren(...history.map((proposal) => {
    const entry = document.createElement('article');
    const outcome = document.createElement('p');
    outcome.textContent = proposal.movement ? 'Giro registrado' : 'Propuesta rechazada';
    entry.append(...renderProjectProposal(proposal), outcome);
    return entry;
  }));
}

function renderInstallmentApplicant(example) {
  const { installmentCop, ownPaymentCop, reservePaidCop, paidBySupportersCop, pendingCop, contributions,
    fundBefore, fundAfter } = example;
  renderFacts('installment-breakdown', [
    ['Valor de la cuota vencida', installmentCop], [`Pago propio de ${applicant.name}`, ownPaymentCop],
    ['Pago realizado con la reserva', reservePaidCop], ['Aportes realizados', paidBySupportersCop],
    ['Total pendiente', pendingCop],
  ]);
  byId('installment-contributions').hidden = contributions.length === 0;
  byId('installment-contributions').replaceChildren(...contributions.map((contribution) => {
    const { id, assignedCop, paidCop, status } = contribution;
    const item = document.createElement('li');
    const name = document.createElement('strong');
    const detail = document.createElement('span');
    name.textContent = supporters.find((person) => person.id === id).name;
    const result = { paid: 'Pagado', pending: 'Pendiente', failed: 'Fallido · sigue pendiente' }[status];
    detail.textContent = `${result} · Asignado ${money(assignedCop)} · Realizado ${money(paidCop)}`;
    item.append(name, detail);
    return item;
  }));
  renderFacts('installment-balances', [
    ['Saldo antes', fundBefore.balanceCop], ['Saldo después', fundAfter.balanceCop],
    ['Reserva antes', fundBefore.reserveCop], ['Reserva después', fundAfter.reserveCop],
    ['Disponible antes', fundBefore.availableCop], ['Disponible después', fundAfter.availableCop],
  ]);
}

function renderInstallment() {
  const reserve = getInstallmentCase(state, 'reserve', applicant.id);
  const variantsAvailable = !guided || reserve.voteStatus === 'rejected' ||
    (reserve.active && reserve.contributions.every(({ status }) => status !== 'pending'));
  byId('installment-variants').hidden = !variantsAvailable;
  if (!variantsAvailable) installmentVariant = 'reserve';
  const example = getInstallmentCase(state, installmentVariant, profile.value);
  byId('installment-denied').hidden = Boolean(example);
  byId('installment-content').hidden = !example;
  byId('installment-profile').hidden = Boolean(example);
  const isApplicant = profile.value === applicant.id;
  if (!isApplicant) {
    for (const id of ['installment-breakdown', 'installment-contributions', 'installment-balances']) byId(id).replaceChildren();
  }
  if (!example) {
    byId('installment-own').replaceChildren();
    return;
  }

  for (const button of document.querySelectorAll('[data-variant]')) {
    button.setAttribute('aria-pressed', String(button.dataset.variant === installmentVariant));
  }
  const { active, approvals, voteStatus, reserveCop, ownVote, contribution, contributions, nextVoter } = example;
  const reserveAmount = money(reserveCop);
  byId('installment-status').textContent = {
    waiting: `${approvals} de ${installmentSupporters.length} votos a favor. Se necesita unanimidad para usar ${reserveAmount} de la reserva y activar los aportes.`,
    rejected: 'Hubo un voto en contra. La cuota queda pendiente de resolución y los aportes siguen bloqueados.',
    approved: `Se registró una salida de ${reserveAmount} de la reserva. Los aportes ya están asignados.`,
    unneeded: 'La bolsa está vacía. Los aportes se asignaron directamente.',
  }[voteStatus];

  byId('installment-applicant').hidden = !isApplicant;
  if (isApplicant) renderInstallmentApplicant(example);
  byId('installment-vote').hidden = !ownVote;
  byId('installment-vote').textContent = ownVote ? ownDecision({ decision: ownVote }) : '';
  byId('reserve-actions').hidden = isApplicant || voteStatus !== 'waiting' || Boolean(ownVote);
  byId('contribution-actions').hidden = contribution?.status !== 'pending';
  byId('installment-own').hidden = !contribution;
  renderFacts('installment-own', contribution ? [
    ['Tu aporte asignado', contribution.assignedCop], ['Tu aporte realizado', contribution.paidCop],
  ] : []);

  const nextContributor = contributions?.find(({ status }) => status === 'pending')?.id;
  const nextId = isApplicant ? (active ? nextContributor : voteStatus === 'waiting' ? nextVoter : null) : applicant.id;
  const nextName = supporters.find(({ id }) => id === nextId)?.name;
  const next = byId('installment-next');
  next.hidden = !nextId;
  next.dataset.profile = nextId ?? '';
  next.textContent = isApplicant ? `Cambiar al perfil de ${nextName}` : `Volver al perfil de ${applicant.name}`;
  const hint = byId('installment-next-hint');
  hint.textContent = {
    paid: 'Tu aporte quedó pagado.',
    failed: 'Tu aporte falló y sigue pendiente.',
    pending: guided && installmentVariant === 'reserve' && profile.value === guidedVoter
      ? `Para ver el faltante en el resumen de ${applicant.name}, simula un aporte fallido en este perfil.` : '',
  }[contribution?.status] ?? '';
  if (isApplicant && active && !nextContributor && installmentVariant === 'reserve') {
    hint.textContent = 'Puedes abrir el ejemplo con la bolsa vacía o reiniciar el recorrido guiado desde el encabezado.';
  }
  hint.hidden = !hint.textContent;
}

function renderInbox(notices) {
  byId('inbox-empty').hidden = notices.length > 0;
  byId('notices').hidden = notices.length === 0;
  byId('notices').replaceChildren(...notices.map(({ title, version, isCurrent, rounds }) => {
    const notice = document.createElement('li');
    notice.className = 'callout';
    const description = document.createElement('p');
    description.textContent = `${title}. Versión ${version}${isCurrent ? '' : ' (historial)'} · ${votingStatus[rounds.at(-1).status]}`;
    const open = document.createElement('button');
    open.type = 'button';
    open.dataset.version = version;
    open.textContent = `Abrir ficha de la versión ${version}`;
    open.addEventListener('click', () => {
      selectedVersion = version;
      show('sheet');
    });
    notice.append(description, open);
    return notice;
  }));
}

function renderSheet({ application, limit, version, isCurrent, rounds }) {
  const round = rounds.at(-1);
  byId('applicant-name').textContent = application.applicant.name;
  byId('applicant-summary').textContent = application.applicant.summary;
  byId('applicant-history').textContent = application.applicant.history ?? `${application.applicant.name} aún no tiene historial de pagos en la app.`;
  byId('sheet').querySelector('[data-limit]').textContent = money(limit);
  fillDetails('sheet', application);

  byId('sheet-version').textContent = `Versión ${version}${isCurrent ? '' : ' (historial)'} · Ronda ${round.number}`;
  byId('sheet-status').textContent = votingStatus[round.status];
  byId('sheet-votes').textContent = voteProgress(round);
  byId('sheet-decision').textContent = ownDecision(round);
  byId('sheet-history-restriction').hidden = isCurrent;

  const eligible = isCurrent && checkCost(application).withinLimit;
  const canPause = eligible && round.status === 'review';
  const canResume = eligible && round.status === 'meeting';
  const votingActions = byId('voting-actions');
  byId('guided-after-vote').hidden = !guided || !getRecordedDisbursement(state);
  votingActions.hidden = !canPause && !canResume;
  votingActions.dataset.round = round.number;
  votingActions.querySelector('[data-decision="pause"]').hidden = !canPause;
  votingActions.querySelector('[data-decision="resume"]').hidden = !canResume;
  for (const button of votingActions.querySelectorAll('[data-decision="approve"], [data-decision="reject"]')) {
    button.hidden = !canPause || Boolean(round.decision);
  }

  const previousRounds = rounds.slice(0, -1);
  byId('sheet-history').hidden = previousRounds.length === 0;
  byId('round-history').replaceChildren(...previousRounds.map((previous) => {
    const entry = document.createElement('li');
    entry.textContent = `Ronda ${previous.number} · ${votingStatus[previous.status]}. ${voteProgress(previous)}. ${ownDecision(previous)}`;
    return entry;
  }));
}

function refreshRates() {
  today = colombiaDay();
  const active = inPeriod(today);
  byId('rate-warning').hidden = active;
  byId('rate-warning').textContent = active ? '' : unavailable;
  byId('home-example').hidden = !active;
  if (active) fillDetails('home-example', loanDetails(createDemoState().draft));
  byId('start-demo').disabled = !active && !presentation.guided;
  byId('reset-demo').disabled = !active;
  byId('send-form').querySelector('[type="submit"]').disabled = !active;
}

function show(requestedView, moveFocus = true) {
  refreshRates();
  const isApplicant = profile.value === applicant.id;
  const financeAllowed = canViewFinance(state, profile.value);
  const installmentAllowed = !guided || Boolean(getRecordedDisbursement(state));
  const account = getLoanAccount(state, profile.value);
  let view = requestedView;
  if (!isApplicant && planViews.includes(view)) view = 'inbox';

  if (view !== 'score') renderOwnScore(null);
  if (view !== 'education') {
    educationForm.reset();
    delete educationForm.dataset.attemptId;
    byId('education-result').hidden = true;
    byId('education-storage-note').hidden = true;
    for (const id of ['education-result-title', 'education-result-attempt', 'education-capital-feedback', 'education-cash-feedback',
      'education-attempt-number', 'education-capital-case', 'education-cash-case']) {
      byId(id).textContent = '';
    }
  }
  if (!financeAllowed) renderFinance(null, null);

  if (view === 'account' && account) {
    renderLoanAccount(account);
  } else if (view === 'payment-plan' && isApplicant) {
    renderPaymentPlan(getPaymentPlan(state, profile.value));
  } else if (view === 'plan-comparison') {
    renderPlanComparison(getPlanComparison(state, profile.value));
  } else if (view === 'plan-help') {
    renderPlanHelp(getPlanHelp(state, profile.value));
  } else if (view === 'plan-orientation') {
    // The standalone orientation screen has no form or state.
  } else if (view === 'home') {
    byId('home-application').textContent = state.sent ? 'Ver mi solicitud' : 'Simular un préstamo';
  } else if (view === 'score') {
    renderOwnScore(getOwnScore(profile.value), getEducationProgress(state, profile.value)?.bonus);
  } else if (view === 'education') {
    renderEducation(getEducationProgress(state, profile.value));
  } else if (view === 'project') {
    renderProject();
  } else if (view === 'installment' && installmentAllowed) {
    renderInstallment();
  } else if (view === 'finance' && financeAllowed) {
    renderFinance(getFinanceDashboard(state, profile.value), getCircleScore(state, profile.value));
  } else if (isApplicant) {
    if (view === 'application') view = applicantView;
    const canContinueRevision = view === 'needs' && editingVersion && !getRecordedDisbursement(state);
    if (state.sent && !canContinueRevision) view = 'success';
    else if (!applicantViews.includes(view) || view === 'success') view = 'needs';
    else if (view === 'review' && countConfirmed(state) < minimumSupporters) view = 'circle';

    applicantView = view;
    if (view === 'success') {
      editingVersion = null;
      renderApplicantStatus();
    }
    if (view === 'circle') renderCircle();
    if (view === 'needs') renderCostPreview();
    if (view === 'review') {
      if (inPeriod(today)) fillDetails('review', loanDetails(state.draft));
      else for (const field of byId('review').querySelectorAll('[data-field]')) field.textContent = '—';
      byId('review-recipients').textContent = `Recibirán la ficha las ${countConfirmed(state)} personas que confirmaron.`;
    }
  } else {
    const notices = getInbox(state, profile.value);
    const notice = notices.find(({ version }) => version === selectedVersion);
    if (!['support', 'inbox', 'sheet'].includes(view) || (view === 'sheet' && !notice)) view = 'inbox';
    const status = getSupportStatus(state, profile.value);
    const currentNotice = notices.find(({ isCurrent }) => isCurrent);
    const excluded = state.sent && status === 'confirmed' && !currentNotice;
    renderSupport(excluded ? 'excluded' : status, currentNotice);
    if (view === 'inbox') renderInbox(notices);
    if (view === 'sheet') renderSheet(notice);
  }

  if (view !== 'payment-plan' && currentView === 'payment-plan') renderPaymentPlan(null);
  if (view !== 'plan-comparison' && currentView === 'plan-comparison') renderPlanComparison(null);
  if (view !== 'plan-help' && currentView === 'plan-help') renderPlanHelp(null);
  if (view !== 'account' && currentView === 'account') {
    reviewedPayment = null;
    paymentDialog.close();
    byId('account-installments').replaceChildren();
    for (const id of ['account-next-amount', 'account-next-date', 'account-balance', 'payment-progress-label',
      'payment-receipt', 'account-help-status', 'payment-summary']) byId(id).textContent = '';
    byId('payment-progress').value = 0;
    helpForm.reset();
  }
  renderInstallmentReminder(view === 'success' ? getInstallmentReminder(state, profile.value) : null, account);
  navigation.hidden = false;
  byId('guided-vote').hidden = installmentAllowed || (profile.value === guidedVoter && view === 'sheet');
  const navView = view === 'education' ? 'score' : view === 'project' && financeAllowed ? 'finance'
    : ['home', 'account', 'finance', 'installment', 'project', 'score'].includes(view) ? view
      : isApplicant ? 'application' : view === 'sheet' ? 'inbox' : view;
  for (const button of navigation.querySelectorAll('[data-go]')) {
    const destination = button.dataset.go;
    button.hidden = destination === 'payment-plan' ? !isApplicant
      : destination === 'account' ? !account : destination === 'finance' ? !financeAllowed : destination === 'installment' ? !installmentAllowed
      : destination === 'project' ? financeAllowed || !canViewProject(profile.value)
        : !['score', 'home'].includes(destination) && (destination === 'application') !== isApplicant;
    if (destination === (planViews.includes(view) ? 'payment-plan' : navView)) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  }
  for (const section of sections) section.hidden = section.id !== view;
  if (view !== 'plan-orientation') returnFromOrientation = defaultOrientationOpener;
  if (view !== 'plan-help' && returnFromOrientation.dataset.planOrientation !== 'plan-help') {
    returnFromPlanHelp = defaultPlanHelpOpener;
  }
  currentView = view;
  saveNavigation();
  if (moveFocus) byId(`${view}-title`).focus();
}

function resetDraftForm() {
  byId('needs-step').textContent = 'Paso 1 de 3';
  byId('needs-title').textContent = 'Cuéntanos qué necesitas';
  byId('needs-description').textContent = `Elige las opciones para la solicitud de ${applicant.name}.`;
  byId('draft-submit').textContent = 'Continuar al grupo';
  for (const id of ['revision-electorate', 'revision-preview', 'cancel-revision', 'revision-error']) byId(id).hidden = true;
}

function readDetails(form) {
  return {
    amount: amounts[Number(form.get('amount'))],
    reason: form.get('reason'),
    zone: reasons.indexOf(form.get('reason')) >= 3 ? 'personal' : form.get('zone'),
    weeks: terms[Number(form.get('weeks'))],
  };
}

function saveDraft() {
  if (profile.value !== applicant.id || state.sent) return false;
  const updated = updateDraft(state, readDetails(new FormData(draftForm)));
  if (updated) saveState();
  return updated;
}

function renderCostPreview() {
  const draft = readDetails(new FormData(draftForm));
  for (const [key, value] of [['amount', money(draft.amount)], ['weeks', `${draft.weeks} semanas`]]) {
    byId(`${key}-display`).textContent = value;
    draftForm.elements[key].setAttribute('aria-valuetext', value);
  }
  byId('business-area').hidden = draft.zone === 'personal';
  if (draft.zone === 'personal') draftForm.elements.zone.value = '';
  const result = assess(draft, colombiaDay());
  byId('draft-submit').disabled = !result.ok;
  termComparison.hidden = !result.ok;
  if (!result.ok) {
    const preview = byId('revision-preview');
    preview.hidden = false;
    for (const field of preview.querySelectorAll('[data-field]')) field.textContent = '—';
    const warning = preview.querySelector('[data-cost-warning]');
    warning.hidden = false;
    warning.textContent = result.issue;
    return;
  }
  fillDetails('revision-preview', result.plan);
  byId('revision-preview').hidden = false;
  renderTermComparison(draft);
}

const termComparison = byId('term-comparison');
const alternativeWeeks = byId('alternative-weeks');
for (const list of termComparison.querySelectorAll('[data-term-facts]')) {
  for (const [field, label] of [
    ['amount', 'Recibes'], ['installment', 'Cuota semanal'], ['total', 'Total a pagar'],
    ['firstDue', 'Primer vencimiento'], ['interest', 'Intereses de ejemplo'], ['annualRate', 'Tasa efectiva anual'], ['cap', 'Referencia anual'],
  ]) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const value = document.createElement('dd');
    term.textContent = label;
    value.dataset.field = field;
    row.append(term, value);
    list.append(row);
  }
}

function renderTermComparison(draft) {
  if (!assess(draft, colombiaDay()).ok) return;
  if (!alternativeWeeks.options.length || alternativeWeeks.dataset.current !== String(draft.weeks)) {
    const choices = terms.filter((weeks) => weeks !== draft.weeks);
    const previous = Number(alternativeWeeks.value);
    alternativeWeeks.replaceChildren(...choices.map((weeks) => new Option(`${weeks} semanas`, weeks)));
    if (choices.includes(previous)) alternativeWeeks.value = String(previous);
    alternativeWeeks.dataset.current = String(draft.weeks);
  }
  fillDetails('current-term', loanDetails(draft));
  fillDetails('alternative-term', loanDetails({ ...draft, weeks: Number(alternativeWeeks.value) }));
}

byId('choose-alternative').addEventListener('click', () => {
  draftForm.elements.weeks.value = terms.indexOf(Number(alternativeWeeks.value));
  draftForm.elements.weeks.dispatchEvent(new Event('change', { bubbles: true }));
  termComparison.open = false;
  draftForm.elements.weeks.focus();
});

profile.append(new Option(applicant.name, applicant.id));
for (const { id, name } of supporters) profile.append(new Option(name, id));
for (const [key, values, format] of [
  ['amount', amounts, (value) => `$${currency.format(value)}`],
  ['weeks', terms, (value) => String(value)],
]) {
  draftForm.elements[key].max = values.length - 1;
  byId(`${key}-labels`).replaceChildren(...values.map((value) => {
    const mark = document.createElement('span');
    mark.textContent = format(value);
    return mark;
  }));
}
for (const reason of reasons) {
  const label = document.createElement('label');
  label.className = 'choice';
  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'reason';
  input.value = reason;
  input.required = true;
  input.checked = reason === state.draft.reason;
  label.append(input, reason);
  byId('reasons').append(label);
}

function showProfile(moveFocus, destination) {
  selectedVersion = null;
  const returnToVote = guided && profile.value === guidedVoter && !getRecordedDisbursement(state);
  if (returnToVote) selectedVersion = getInbox(state, guidedVoter).find(({ isCurrent }) => isCurrent)?.version ?? null;
  const view = destination ?? (currentView === 'education' ? 'score' : ['project', 'score', 'finance'].includes(currentView) ? currentView : returnToVote ? 'sheet'
    : currentView === 'installment' ? currentView : profile.value === applicant.id ? applicantView : state.sent ? 'inbox' : 'support');
  show(view, moveFocus);
  const name = profile.selectedOptions[0].textContent;
  const title = byId(`${currentView}-title`).textContent;
  announce(`Perfil de prueba: ${name}. ${title}.`);
}

function switchProfile(id, destination) {
  profile.value = id;
  showProfile(true, destination);
}

profile.addEventListener('change', () => {
  demoControls.open = false;
  showProfile(true);
});
byId('home-application').addEventListener('click', () => switchProfile(applicant.id, 'application'));
byId('home-support').addEventListener('click', () => switchProfile(guidedVoter, 'support'));

byId('education-retry').addEventListener('click', () => {
  const progress = getEducationProgress(state, profile.value);
  if (currentView !== 'education' || !progress?.last || progress.bonus) return;
  renderEducation(progress, true);
  byId('education-form-title').focus();
});
educationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (currentView !== 'education' || educationForm.hidden || !educationForm.reportValidity()) return;
  const fields = new FormData(educationForm);
  const result = submitEducationAttempt(state, profile.value, educationForm.dataset.attemptId, {
    capital: Number(fields.get('capital')),
    capitalReason: fields.get('capitalReason'),
    shortfall: Number(fields.get('shortfall')),
    cashReason: fields.get('cashReason'),
  });
  if (!result) return;
  if (!saveState()) rememberStorageWarnings('education-storage-note', 'own-education-storage-note');
  renderEducation(getEducationProgress(state, profile.value));
  byId('education-result-title').focus();
});

comparisonScenario.append(...Object.entries(planComparisonScenarios).map(([id, label]) => new Option(label, id)));
comparisonScenario.addEventListener('change', () => {
  if (currentView !== 'plan-comparison' || !selectPlanComparisonScenario(state, profile.value, comparisonScenario.value)) return;
  if (!saveState()) rememberStorageWarnings('plan-comparison-storage-note');
  renderPlanComparison(getPlanComparison(state, profile.value));
});
byId('back-from-plan-comparison').addEventListener('click', () => {
  show('payment-plan', false);
  planActions.firstElementChild.focus();
});
for (const button of planHelpOpeners) {
  button.addEventListener('click', () => {
    returnFromPlanHelp = button;
    show('plan-help');
  });
}
for (const button of orientationOpeners) {
  button.addEventListener('click', () => {
    returnFromOrientation = button;
    show('plan-orientation');
  });
}
byId('back-from-plan-help').addEventListener('click', () => {
  const button = returnFromPlanHelp;
  show(button.dataset.planHelp, false);
  button.focus();
});
byId('back-from-plan-orientation').addEventListener('click', () => {
  const button = returnFromOrientation;
  show(button.dataset.planOrientation, false);
  button.focus();
});
const planHelpReason = byId('plan-help-reason');
planHelpReason.append(...helpReasons.map((reason) => new Option(reason, reason)));
planHelpForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (currentView !== 'plan-help' || !requestPlanHelp(state, profile.value, planHelpReason.value)) return;
  if (!saveState()) rememberStorageWarnings('plan-help-storage-note');
  renderPlanHelp(getPlanHelp(state, profile.value));
  byId('plan-help-status').focus();
});

const helpReasonSelect = byId('account-help-reason');
helpReasonSelect.append(...helpReasons.map((reason) => new Option(reason, reason)));
helpForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!requestLoanHelp(state, profile.value, helpReasonSelect.value)) return;
  helpForm.reset();
  saveState();
  show('account', false);
  byId('account-help-title').focus();
  announce('Solicitud de contacto simulado registrada.');
});

byId('review-payment').addEventListener('click', () => {
  const account = getLoanAccount(state, profile.value);
  if (!account?.next) return;
  const { next, requestId, version } = account;
  reviewedPayment = { requestId, version, number: next.number };
  byId('payment-summary').textContent = `Cuota ${next.number} · ${money(next.amountCop)} · ${reminderDate.format(new Date(next.dueDate))}`;
  paymentDialog.showModal();
});

paymentDialog.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!paymentDialog.open) return;
  const expected = reviewedPayment;
  reviewedPayment = null;
  paymentDialog.close();
  if (event.submitter?.value !== 'confirm' || !payNextInstallment(state, profile.value, expected)) return;
  saveState();
  show('account');
});

paymentDialog.addEventListener('cancel', () => {
  reviewedPayment = null;
});

installmentReminder.addEventListener('click', (event) => {
  const intention = event.target.dataset.intention;
  if (!recordInstallmentIntention(state, profile.value, intention)) return;

  saveState();
  if (intention === 'need-to-talk') {
    show('account', false);
    byId('account-help-title').focus();
    return;
  }
  renderReminderIntention(intention);
});

for (const id of ['choose-invited', 'installment-profile', 'project-profile']) {
  byId(id).addEventListener('click', () => {
    demoControls.open = true;
    profile.focus();
  });
}
projectForm.addEventListener('input', validateProjectDraft);
projectForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const result = submitProjectProposal(state, profile.value, ...readProjectDraft());
  if (result.status !== 'submitted') {
    renderProjectValidation(result);
    return;
  }
  projectForm.reset();
  saveState();
  show('project');
  announce(byId('project-status').textContent);
});
byId('project-vote-actions').addEventListener('click', (event) => {
  const id = Number(event.currentTarget.dataset.proposalId);
  if (!voteOnProject(state, profile.value, id, event.target.dataset.projectVote)) return;
  saveState();
  show('project');
  announce(byId('project-status').textContent);
});
byId('project-confirm').addEventListener('click', (event) => {
  const result = confirmProjectTransfer(state, profile.value, Number(event.currentTarget.dataset.proposalId));
  if (result.created) saveState();
  show('project');
  announce(byId('project-status').textContent);
});
for (const [id, action] of [
  ['start-demo', () => openJourney(true)],
  ['reset-demo', () => openJourney(true, true)],
  ['exit-demo', () => openJourney(false)],
  ['guided-vote', () => switchProfile(guidedVoter, 'sheet')],
]) {
  byId(id).addEventListener('click', () => {
    demoControls.open = false;
    action();
  });
}
byId('guided-return').addEventListener('click', () => switchProfile(applicant.id));
byId('simulate-installment').addEventListener('click', () => {
  installmentVariant = 'reserve';
  show('installment');
});

for (const button of document.querySelectorAll('[data-variant]')) {
  button.addEventListener('click', () => {
    installmentVariant = button.dataset.variant;
    show('installment', false);
    announce(byId('installment-status').textContent);
  });
}

byId('installment-next').addEventListener('click', (event) => {
  const id = event.currentTarget.dataset.profile;
  if (id) switchProfile(id);
});

byId('reserve-actions').addEventListener('click', (event) => {
  if (!voteOnInstallmentReserve(state, installmentVariant, profile.value, event.target.dataset.reserveVote)) return;
  saveState();
  show('installment');
  announce(byId('installment-status').textContent);
});

byId('contribution-actions').addEventListener('click', (event) => {
  if (!simulateInstallmentContribution(state, installmentVariant, profile.value, event.target.dataset.contribution)) return;
  saveState();
  show('installment');
  announce(byId('installment-next-hint').textContent);
});

byId('plan-start-date').textContent = `Fecha de inicio del ejemplo: ${reminderDate.format(new Date(paymentPlanStartDate))}.`;
for (const input of planInputs) {
  if (input.type === 'number') input.max = maxPlanAmountCop;
  if (input.type === 'date') input.min = paymentPlanStartDate;
}
planEditor.addEventListener('toggle', () => {
  if (!planEditor.open && currentView === 'payment-plan') fillPaymentPlanForm(getPaymentPlan(state, profile.value)?.values);
});
byId('plan-cancel').addEventListener('click', () => {
  planEditor.open = false;
  fillPaymentPlanForm(getPaymentPlan(state, profile.value)?.values);
  planEditor.querySelector('summary').focus();
});
planForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (currentView !== 'payment-plan' || !planEditor.open) return;
  const values = Object.fromEntries([...planInputs].map((input) => {
    if (input.type === 'checkbox') return [input.name, input.checked];
    return [input.name, input.type === 'number' ? input.valueAsNumber : input.value];
  }));
  if (!updatePaymentPlan(state, profile.value, values)) {
    byId('plan-error').hidden = false;
    return;
  }
  if (!saveState()) rememberStorageWarnings('plan-storage-note');
  planEditor.open = false;
  renderPaymentPlan(getPaymentPlan(state, profile.value));
  byId('plan-result-title').focus();
  announce(`Faltante para la cuota: ${byId('plan-installment-gap').textContent}.`);
});

for (const button of document.querySelectorAll('[data-go]')) {
  button.addEventListener('click', () => show(button.dataset.go));
}

byId('edit-draft').addEventListener('click', renderCostPreview);

const loanSliders = [draftForm.elements.amount, draftForm.elements.weeks];
for (const slider of loanSliders) slider.addEventListener('input', renderCostPreview);

draftForm.addEventListener('change', (event) => {
  if (event.target === alternativeWeeks) {
    renderTermComparison(readDetails(new FormData(draftForm)));
    return;
  }
  byId('revision-error').hidden = true;
  if (editingVersion) saveNavigation();
  else saveDraft();
  if (!byId('revision-preview').hidden) renderCostPreview();
  if (loanSliders.includes(event.target) && !byId('draft-submit').disabled) {
    const { installment, total } = loanDetails(readDetails(new FormData(draftForm)));
    announce(`Cuota semanal ${money(installment)}. Total a pagar ${money(total)}.`);
  }
});
draftForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!editingVersion) {
    if (saveDraft()) show('circle');
    return;
  }

  const form = new FormData(draftForm);
  if (!submitRevision(state, profile.value, editingVersion, readDetails(form), form.getAll('electorate'))) {
    const error = byId('revision-error');
    error.hidden = false;
    error.textContent = 'Cambia al menos un dato o el grupo y conserva al menos cinco personas habilitadas.';
    return;
  }

  saveState();
  show('success');
  announce(`${byId('applicant-version').textContent}. ${byId('applicant-status').textContent}.`);
});

function renderRevisionForm(version, { amount, reason, weeks, zone }, electorate) {
  draftForm.elements.zone.value = zone;
  editingVersion = version;
  draftForm.elements.amount.value = amounts.indexOf(amount);
  draftForm.elements.reason.value = reason;
  draftForm.elements.weeks.value = terms.indexOf(weeks);
  const choices = supporters.filter(({ id }) => getSupportStatus(state, id) === 'confirmed');
  byId('revision-choices').replaceChildren(...choices.map(({ id, name }) => {
    const label = document.createElement('label');
    label.className = 'choice';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.name = 'electorate';
    input.value = id;
    input.checked = electorate.includes(id);
    label.append(input, name);
    return label;
  }));
  byId('needs-step').textContent = 'Solicitud de prueba';
  byId('needs-title').textContent = `Prepara la versión ${version + 1}`;
  byId('needs-description').textContent = 'Puedes cambiar las condiciones y quiénes votan. La nueva ficha empieza sin votos.';
  byId('draft-submit').textContent = 'Enviar nueva versión';
  byId('revision-electorate').hidden = false;
  renderCostPreview();
  byId('cancel-revision').hidden = false;
  byId('revision-error').hidden = true;
}

byId('edit-revision').addEventListener('click', () => {
  const current = getApplicationStatus(state, profile.value);
  if (!current || getRecordedDisbursement(state)) return;

  renderRevisionForm(current.version, current.application, current.electorate);
  show('needs');
});

byId('voting-actions').addEventListener('click', (event) => {
  const decision = event.target.dataset.decision;
  if (!decision) return;

  const round = Number(byId('voting-actions').dataset.round);
  const selection = [state, profile.value, selectedVersion, round];
  const updated = decision === 'pause' ? pauseForMeeting(...selection)
    : decision === 'resume' ? resumeAfterMeeting(...selection)
      : recordVote(...selection, decision);
  if (!updated) return;

  if (decision === 'approve') {
    const authorization = getDisbursementAuthorization(state);
    if (authorization) registerDisbursement(state, authorization);
  }
  saveState();
  show('sheet');
  announce(`${byId('sheet-status').textContent}. ${byId('sheet-votes').textContent}. ${byId('sheet-decision').textContent}`);
});

inviteForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = invitee.selectedOptions[0]?.textContent;
  if (profile.value !== applicant.id || !inviteSupporter(state, invitee.value)) return;

  saveState();
  renderCircle();
  if (inviteForm.hidden) byId('circle-title').focus();
  announce(`Invitación enviada a ${name}. ${byId('progress').textContent}`);
});

byId('open-current-sheet').addEventListener('click', () => {
  const currentNotice = getInbox(state, profile.value).find(({ isCurrent }) => isCurrent);
  if (!currentNotice) return;
  selectedVersion = currentNotice.version;
  show('sheet');
});

responseForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const response = event.submitter?.value;
  if (!respondToInvitation(state, profile.value, response)) return;

  saveState();
  show('support');
  announce(byId('support-explanation').textContent);
});

byId('send-form').addEventListener('submit', (event) => {
  event.preventDefault();
  if (profile.value !== applicant.id) return;

  if (submitApplication(state)) {
    saveState();
    show('success');
  } else {
    show('circle');
    announce(byId('progress').textContent);
  }
});

for (const label of document.querySelectorAll('[data-applicant-name]')) label.textContent = applicant.name;
function refreshDay() {
  if (today !== colombiaDay()) show(currentView, false);
}
window.addEventListener('focus', refreshDay);
document.addEventListener('visibilitychange', refreshDay);
document.addEventListener('click', refreshDay, true);
setInterval(refreshDay, 60_000);
renderScoreComparison();
openJourney(guided, false, false);
byId('startup-message').hidden = true;
demoControls.hidden = false;
