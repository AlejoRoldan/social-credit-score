const el = (id) => document.getElementById(id);
const links = new URLSearchParams(location.hash.slice(1));
const registrationCode = links.get('inscripcion');
const circleInvitation = links.get('circulo');
const authForm = el('sign-in');
const authActions = el('auth-actions');
const feedbackForm = el('feedback-form');
const scenarios = { inventario: 'Compra de inventario', herramientas: 'Reposición de herramientas', transporte: 'Gastos de transporte' };
const money = new Intl.NumberFormat('es-CO').format;
let enteringCode = false;
let feedbackDirty = false;

async function api(route, body) {
  const response = await fetch(`/api/pilot/${route}`, body === undefined ? undefined : {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const value = await response.json();
  if (!response.ok) throw Object.assign(new Error(value.error), { status: response.status, code: value.code });
  return value;
}

function notify(message) { el('message').textContent = message; }

function renderItems(id, items) {
  el(id).replaceChildren(...items.map((text) => {
    const item = document.createElement('li');
    item.textContent = text;
    return item;
  }));
}

function render(state) {
  el('entry').hidden = true;
  el('workspace').hidden = false;
  el('member-name').textContent = state.name;
  el('circle-form').hidden = Boolean(state.circle);
  el('owned-circle').hidden = !state.circle;
  if (state.circle) {
    el('circle-name').textContent = state.circle.name;
    renderItems('circle-responses', state.circle.responses.map(({ display_name, accepted }) => {
      const status = accepted === null ? 'Invitación pendiente' : (accepted ? 'Invitación aceptada' : 'Invitación declinada');
      return `${display_name} · ${status}`;
    }));
  }
  renderItems('memberships', [
    ...state.memberships.map(({ name }) => `${name} · Invitación aceptada`),
    ...state.declinedInvitations.map((name) => `${name} · Invitación declinada`),
  ]);
  el('invitation-history').hidden = !state.memberships.length && !state.declinedInvitations.length;
  el('application-form').hidden = Boolean(state.application);
  el('application-result').hidden = !state.application;
  if (state.application) {
    const { scenario, amount_cop, weeks } = state.application;
    el('application-result').textContent = `Solicitud de prueba registrada. ${scenarios[scenario]} · $${money(amount_cop)} COP · ${weeks} semanas.`;
  }
  if (state.feedback && !feedbackDirty) {
    feedbackForm.elements.ease.value = state.feedback.ease;
    feedbackForm.elements.comment.value = state.feedback.comment;
  }
  el('feedback-saved').hidden = !state.feedback || feedbackDirty;
}

function renderInvitations(invitations) {
  el('invitations').hidden = !invitations.length;
  el('invitation-list').replaceChildren(...invitations.map(({ invitation, name, owner, accepted }) => {
    const card = el('invitation-template').content.cloneNode(true);
    card.querySelector('h3').textContent = name;
    card.querySelector('.invitation-description').textContent = accepted === null
      ? `${owner} te invita a su círculo.`
      : `Ya ${accepted ? 'aceptaste' : 'declinaste'} la invitación de ${owner}.`;
    const actions = card.querySelector('.invitation-actions');
    actions.hidden = accepted !== null;
    card.querySelector('.invitation-help').hidden = actions.hidden;
    for (const button of actions.querySelectorAll('button')) {
      button.addEventListener('click', run(actions, async () => {
        await api('circle-response', { invitation, accepted: button.dataset.answer === 'accept' });
        await refresh();
        notify('Tu respuesta está guardada.');
        el('message').focus();
      }));
    }
    return card;
  }));
}

async function refresh() {
  const state = await api('state');
  render(state);
  const invitations = state.invitations;
  if (circleInvitation && !invitations.some(({ invitation }) => invitation === circleInvitation)) {
    try {
      const invitation = await api('circle-preview', { invitation: circleInvitation });
      invitations.push({ ...invitation, invitation: circleInvitation });
    } catch (error) {
      notify(error.message);
    }
  }
  renderInvitations(invitations);
}

function showEntry() {
  el('workspace').hidden = true;
  el('entry').hidden = false;
  el('registration').hidden = !registrationCode;
  authForm.elements.name.required = Boolean(registrationCode);
  authForm.elements.consent.required = Boolean(registrationCode);
}

function run(button, callback) {
  return async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    notify('');
    try { await callback(event); }
    catch (error) { notify(error.message || 'Intenta de nuevo.'); }
    finally { button.disabled = false; }
  };
}

function authData() {
  return { email: authForm.elements.email.value,
    name: authForm.elements.name.value, consent: authForm.elements.consent.checked, invitation: registrationCode };
}

function showCodeStep(visible) {
  enteringCode = visible;
  const { email, code } = authForm.elements;
  email.readOnly = visible;
  code.required = visible;
  code.value = '';
  code.removeAttribute('aria-invalid');
  el('code-email').textContent = visible ? email.value : '';
  el('code-help').hidden = !visible;
  el('code-field').hidden = !visible;
  el('use-code').hidden = visible;
  el('resend').hidden = !visible;
  el('change-email').hidden = !visible;
  el('auth-button').textContent = visible ? 'Entrar al piloto' : 'Enviar código';
  (visible ? code : email).focus();
}

async function requestCode() {
  const email = authForm.elements.email;
  email.readOnly = true;
  try {
    const { resendAfterSeconds } = await api('auth-start', authData());
    showCodeStep(true);
    notify(`Solicitamos un código. Puedes pedir otro después de ${resendAfterSeconds} segundos.`);
  } finally {
    email.readOnly = enteringCode;
  }
}

const codeInput = authForm.elements.code;
codeInput.addEventListener('input', () => codeInput.removeAttribute('aria-invalid'));
authForm.addEventListener('submit', run(authActions, async () => {
  if (!enteringCode) return requestCode();
  try {
    await api('auth-finish', { ...authData(), code: codeInput.value });
  } catch (error) {
    if (error.code === 'code_unusable') {
      codeInput.value = '';
      codeInput.setAttribute('aria-invalid', 'true');
      codeInput.focus();
    }
    throw error;
  }
  if (registrationCode) history.replaceState(null, '', `/piloto${circleInvitation ? `#circulo=${encodeURIComponent(circleInvitation)}` : ''}`);
  authForm.reset();
  showCodeStep(false);
  try { await refresh(); }
  catch { notify('Verificamos tu correo. Recarga la página para recuperar tu sesión.'); }
}));
el('resend').addEventListener('click', run(authActions, requestCode));
el('use-code').addEventListener('click', run(authActions, async () => {
  if (authForm.reportValidity()) showCodeStep(true);
}));
el('change-email').addEventListener('click', run(authActions, async () => {
  showCodeStep(false);
}));
el('logout').addEventListener('click', run(el('logout'), async () => {
  await api('logout', {});
  location.replace('/piloto');
}));

feedbackForm.addEventListener('input', () => {
  feedbackDirty = true;
  el('feedback-draft').hidden = false;
  el('feedback-saved').hidden = true;
});

for (const [id, route, success] of [
  ['circle-form', 'circle', 'Círculo creado.'],
  ['application-form', 'application', 'Solicitud de prueba registrada.'],
  ['feedback-form', 'feedback', 'Gracias. Guardamos tu respuesta.'],
]) {
  const form = el(id);
  form.addEventListener('submit', run(form.querySelector('button'), async () => {
    const data = Object.fromEntries(new FormData(form));
    for (const key of ['amount', 'weeks', 'ease']) if (key in data) data[key] = Number(data[key]);
    await api(route, data);
    if (form === feedbackForm) {
      const { ease, comment } = feedbackForm.elements;
      feedbackDirty = Number(ease.value) !== data.ease || comment.value !== data.comment;
      el('feedback-draft').hidden = !feedbackDirty;
    }
    await refresh();
    notify(success);
  }));
}

const inviteForm = el('circle-invite-form');
inviteForm.addEventListener('submit', run(inviteForm.querySelector('button'), async () => {
  await api('circle-invite', { email: inviteForm.elements.email.value });
  inviteForm.reset();
  await refresh();
  notify('Invitación registrada. La otra persona puede verla en su cuenta.');
}));

try {
  const { privacyUrl } = await api('config');
  el('privacy').href = privacyUrl;
  await refresh();
} catch (error) {
  if (error.status === 401) showEntry();
  else notify('El piloto no está disponible en este momento.');
}
