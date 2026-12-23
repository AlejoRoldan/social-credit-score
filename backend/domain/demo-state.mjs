import { assess, classify, colombiaDay, inPeriod, purposes, quote, verify } from "./credit-engine-state.mjs";
export const applicant = Object.freeze({
  id: 'diana',
  name: 'Diana',
  summary: 'Vende desayunos en su barrio en Medellín.',
  history: null,
});

export const supporters = Object.freeze([
  { id: 'ana', name: 'Ana' },
  { id: 'camilo', name: 'Camilo' },
  { id: 'elena', name: 'Elena' },
  { id: 'jose', name: 'José' },
  { id: 'luz', name: 'Luz' },
  { id: 'mateo', name: 'Mateo' },
  { id: 'rosa', name: 'Rosa' },
].map(Object.freeze));

export const amounts = Object.freeze([200_000, 300_000, 400_000]);
export const terms = Object.freeze([4, 5, 8]);
export const reasons = purposes;

export const minimumSupporters = 5;
export const contributionLimit = 10_000;
const installmentIntentions = ['plan-to-pay', 'need-to-talk'];

export function createDemoState() {
  return {
    pricingVersion: 10,
    draft: { amount: 300_000, reason: reasons[3], zone: 'personal', weeks: 5 },
    circle: { ana: 'confirmed', camilo: 'confirmed', elena: 'confirmed', jose: 'confirmed', luz: 'pending' },
    sent: null,
  };
}

export function updateDraft(state, details) {
  if (state.sent || state.pricingVersion !== 10 || !details || !assess(details, colombiaDay()).ok) return false;
  const { amount, reason, weeks, zone } = details;
  state.draft = { amount, reason, weeks, zone };
  return true;
}

function validDetails({ amount, reason, weeks, zone }) {
  return amounts.includes(amount) && terms.includes(weeks) && Boolean(classify(reason, zone));
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isStoredVersion(version, allowLegacy = false) {
  if (!isRecord(version) || !isRecord(version.application) || !validDetails(version.application) ||
      !verify(version.application, version.application.day) ||
      typeof version.application.applicant?.name !== 'string' || !isRecord(version.recipients)) return false;

  if (allowLegacy && version.rounds === undefined) return true;
  return Number.isInteger(version.version) && Array.isArray(version.rounds) && version.rounds.length > 0 &&
    version.rounds.every((round) => isRecord(round) && isRecord(round.votes));
}

export function isStoredDemoState(state) {
  return isRecord(state) && state.pricingVersion === 10 && isRecord(state.draft) && validDetails(state.draft) &&
    isRecord(state.circle) && Object.values(state.circle).every((status) => ['confirmed', 'pending', 'declined'].includes(status)) &&
    (state.sent == null || isStoredVersion(state.sent, true)) &&
    (state.previousVersions === undefined ||
      (Array.isArray(state.previousVersions) && state.previousVersions.every((version) => isStoredVersion(version))));
}

export function loanDetails(input) {
  return quote(input, colombiaDay());
}

// Una ficha conserva su fecha y calendario durante toda la ronda.
export function checkCost(plan) {
  const today = colombiaDay();
  return { withinLimit: inPeriod(today) && plan?.day <= today && verify(plan, plan.day) };
}

function validRound(state, current) {
  return state.pricingVersion === 10 && checkCost(current.application).withinLimit && matchesRound(current);
}

export function getSupportStatus(state, profileId) {
  return supporters.some(({ id }) => id === profileId) && Object.hasOwn(state.circle, profileId)
    ? state.circle[profileId]
    : 'uninvited';
}

export function inviteSupporter(state, profileId) {
  if (state.sent || !supporters.some(({ id }) => id === profileId) || getSupportStatus(state, profileId) !== 'uninvited') {
    return false;
  }

  state.circle[profileId] = 'pending';
  return true;
}

export function respondToInvitation(state, profileId, response) {
  if (state.sent || getSupportStatus(state, profileId) !== 'pending' || !['confirmed', 'declined'].includes(response)) {
    return false;
  }

  state.circle[profileId] = response;
  return true;
}

function confirmedSupporters(state) {
  return supporters.filter(({ id }) => getSupportStatus(state, id) === 'confirmed');
}

export function countConfirmed(state) {
  return confirmedSupporters(state).length;
}

function newRequestId() {
  const random = globalThis.crypto?.getRandomValues?.(new Uint32Array(4));
  return random?.join('-') ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function migrateLegacyRequest(state) {
  if (!state.sent || state.requestId) return false;

  state.requestId = newRequestId();
  return true;
}

export function submitApplication(state) {
  if (state.sent) return true;

  const confirmed = confirmedSupporters(state);
  if (confirmed.length < minimumSupporters) return false;

  const next = makeVersion(1, state.draft, confirmed.map(({ id }) => id), state.pricingVersion);
  if (!next) return false;
  state.requestId = newRequestId();
  state.sent = next;
  return true;
}

function newRound() {
  return { paused: false, votes: {} };
}

function makeVersion(version, details, electorate, pricingVersion) {
  if (pricingVersion !== 10) return null;
  const plan = assess(details, colombiaDay()).plan;
  if (!plan) return null;
  return {
    application: { applicant: { ...applicant }, ...plan },
    recipients: Object.fromEntries(electorate.map((id) => [id, contributionLimit])),
    version,
    rounds: [newRound()],
  };
}

// Bind the round to the exact simulated quote. A change requires new votes.
function matchesRound(current) {
  const round = current.rounds.at(-1);
  return Object.keys(round.votes).length === 0 || round.quoteSnapshot === JSON.stringify(current.application);
}

function currentVersion(state) {
  const { sent } = state;
  // HU 1.1 stored the original application and recipients without voting data.
  if (sent && !sent.rounds) return { ...sent, version: 1, rounds: [newRound()] };
  return sent;
}

function describeRound(round, electorateSize, number) {
  const votes = Object.values(round.votes);
  const approvals = votes.filter((vote) => vote === 'approve').length;
  let status = 'review';
  if (round.paused) status = 'meeting';
  else if (votes.length === electorateSize) {
    status = approvals === electorateSize ? 'approved' : 'rejected';
  }

  return { number, status, electorateSize, approvals, rejections: votes.length - approvals };
}

export function getApplicationStatus(state, profileId) {
  const current = currentVersion(state);
  if (!current || profileId !== applicant.id) return null;

  const electorate = Object.keys(current.recipients);
  const round = describeRound(current.rounds.at(-1), electorate.length, current.rounds.length);
  const cost = { withinLimit: validRound(state, current) };
  const { requestId } = state;
  const authorization = requestId && round.status === 'approved' && cost.withinLimit
    ? { id: `${requestId}:${current.version}`, version: current.version, principalCop: current.application.amount }
    : null;
  return {
    version: current.version,
    application: current.application,
    electorate,
    round,
    cost,
    authorization,
  };
}

export function getDisbursementAuthorization(state) {
  return getApplicationStatus(state, applicant.id)?.authorization ?? null;
}

export function getRecordedDisbursement(state) {
  return state.disbursements?.find(({ requestId }) => requestId === state.requestId) ?? null;
}

export function getInstallmentReminder(state, profileId) {
  const current = getApplicationStatus(state, profileId);
  const movement = current && getRecordedDisbursement(state);
  if (!movement || movement.version !== current.version) return null;
  if (!verify(current.application, current.application.day) || !matchesRound(currentVersion(state))) return null;

  const { requestId } = movement;
  const intention = state.installmentIntention;
  return {
    requestId,
    dueDate: current.application.schedule[0].dueDate,
    amountCop: current.application.installment,
    intention: intention?.requestId === requestId ? intention.value : null,
  };
}

export function recordInstallmentIntention(state, profileId, value) {
  if (!installmentIntentions.includes(value)) return false;
  const reminder = getInstallmentReminder(state, profileId);
  if (!reminder) return false;

  if (reminder.intention !== value) state.installmentIntention = { requestId: reminder.requestId, value };
  return true;
}

export function getInbox(state, profileId) {
  const current = currentVersion(state);
  if (!current) return [];

  return [...(state.previousVersions ?? []), current].reverse()
    .filter(({ recipients }) => Object.hasOwn(recipients, profileId))
    .map(({ application, recipients, version, rounds }) => ({
      title: `${application.applicant.name} envió su solicitud`,
      application: structuredClone(application),
      limit: recipients[profileId],
      version,
      isCurrent: version === current.version,
      rounds: rounds.map((round, index) => ({
        ...describeRound(round, Object.keys(recipients).length, index + 1),
        decision: round.votes[profileId] ?? null,
      })),
    }));
}

export function submitRevision(state, profileId, version, details, electorate) {
  const current = currentVersion(state);
  if (!current || profileId !== applicant.id || current.version !== version || getRecordedDisbursement(state) ||
      !details || !validDetails(details) || !Array.isArray(electorate)) return false;

  const recipients = new Set(electorate);
  if (recipients.size !== electorate.length || recipients.size < minimumSupporters ||
      electorate.some((id) => getSupportStatus(state, id) !== 'confirmed')) return false;

  const { amount, reason, weeks } = current.application;
  const previousElectorate = Object.keys(current.recipients);
  const sameElectorate = previousElectorate.length === recipients.size && previousElectorate.every((id) => recipients.has(id));
  if (amount === details.amount && reason === details.reason && weeks === details.weeks && sameElectorate) return false;

  const next = makeVersion(current.version + 1, details, electorate, state.pricingVersion);
  if (!next) return false;
  state.previousVersions = [...(state.previousVersions ?? []), current];
  state.sent = next;
  return true;
}

function eligibleVersion(state, profileId, version, round, requiredStatus) {
  const current = currentVersion(state);
  if (!current || current.version !== version || current.rounds.length !== round ||
      !Object.hasOwn(current.recipients, profileId)) return null;

  const { status } = describeRound(current.rounds.at(-1), Object.keys(current.recipients).length, round);
  return status === requiredStatus && validRound(state, current) ? current : null;
}

export function recordVote(state, profileId, version, round, vote) {
  if (vote !== 'approve' && vote !== 'reject') return false;

  const current = eligibleVersion(state, profileId, version, round, 'review');
  if (!current) return false;

  const activeRound = current.rounds.at(-1);
  if (Object.hasOwn(activeRound.votes, profileId)) return false;

  const quoteSnapshot = JSON.stringify(current.application);
  const updatedRound = { ...activeRound, quoteSnapshot, votes: { ...activeRound.votes, [profileId]: vote } };
  state.sent = { ...current, rounds: [...current.rounds.slice(0, -1), updatedRound] };
  return true;
}

export function pauseForMeeting(state, profileId, version, round) {
  const current = eligibleVersion(state, profileId, version, round, 'review');
  if (!current) return false;

  state.sent = {
    ...current,
    rounds: [...current.rounds.slice(0, -1), { ...current.rounds.at(-1), paused: true }],
  };
  return true;
}

export function resumeAfterMeeting(state, profileId, version, round) {
  const current = eligibleVersion(state, profileId, version, round, 'meeting');
  if (!current) return false;

  state.sent = { ...current, rounds: [...current.rounds, newRound()] };
  return true;
}
