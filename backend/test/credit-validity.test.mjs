import assert from 'node:assert/strict';
import { test } from 'node:test';
import { useCatalogDate } from '../fixtures/catalog-clock.mjs';
import { colombiaDay, inPeriod, catalog } from '../domain/credit-engine-state.mjs';
import * as demo from '../domain/demo-state.mjs';
import * as react from '../domain/v10-state.mjs';
import { getLoanAccount, payNextInstallment } from '../domain/loan-account-state.mjs';
import { registerDisbursement, restoreFinance, getDisbursementStatus } from '../domain/finance-state.mjs';

const expiry = Date.parse('2027-01-01T05:00:00Z');
const voters = demo.supporters.slice(0, 5).map(({ id }) => id);
function request() {
  const state = demo.createDemoState();
  assert.ok(demo.respondToInvitation(state, 'luz', 'confirmed'));
  assert.ok(demo.submitApplication(state));
  return state;
}

test('la fecha cambia a medianoche de Bogotá y admite otros meses sin modificar el motor', () => {
  assert.equal(colombiaDay(expiry - 1), catalog.until);
  assert.equal(colombiaDay(expiry), '2027-01-01');
  for (const day of [catalog.from, catalog.until]) assert.ok(inPeriod(day));
  for (const day of ['2026-11-30', '2027-01-01', '2026-12-32', '2026-12-1', null]) {
    assert.equal(inPeriod(day), false);
  }
  const period = { from: '2028-02-01', until: '2028-03-01' };
  assert.ok(inPeriod('2028-02-29', period));
  assert.ok(inPeriod('2028-03-01', period));
  assert.equal(inPeriod('2028-02-30', period), false);
});

test('ambas interfaces comparten los 18 planes y rechazan destinos sin clasificar', (t) => {
  useCatalogDate(t);
  for (const [zone, reason, payment] of [['personal', demo.reasons[3], 60746], ['urbana', demo.reasons[0], 61170]]) {
    for (const amount of demo.amounts) for (const weeks of demo.terms) {
      const draft = { amount, weeks, zone, reason };
      const plan = demo.loanDetails(draft);
      assert.deepEqual(react.loanDetails(draft), plan);
      if (amount === 300000 && weeks === 5) assert.equal(plan.installment, payment);
      assert.equal(plan.schedule.at(-1).balance, 0);
      assert.equal(plan.schedule.reduce((sum, r) => sum + r.interestCop, 0), plan.interest);
      assert.equal(plan.total, plan.installment * weeks);
      assert.equal(plan.total, plan.amount + plan.interest);
      assert.ok(plan.ea < plan.cap);
      assert.throws(() => demo.loanDetails({ ...draft, zone: 'rural' }), RangeError);
    }
  }
});

test('al vencer se bloquean la cotización, el envío, la revisión, el voto y el giro pendiente', (t) => {
  useCatalogDate(t);
  const state = request();
  const approved = request();
  for (const id of voters) assert.ok(demo.recordVote(approved, id, 1, 1, 'approve'));
  const auth = demo.getDisbursementAuthorization(approved);
  assert.ok(auth);
  t.mock.timers.setTime(expiry);
  const draft = demo.createDemoState();
  demo.respondToInvitation(draft, 'luz', 'confirmed');
  assert.throws(() => demo.loanDetails(draft.draft), /vigente/);
  assert.equal(demo.updateDraft(draft, draft.draft), false);
  assert.equal(demo.submitApplication(draft), false);
  assert.equal(demo.submitRevision(state, 'diana', 1, { ...state.draft, weeks: 8 }, voters), false);
  assert.equal(demo.recordVote(state, 'ana', 1, 1, 'approve'), false);
  assert.equal(demo.getDisbursementAuthorization(approved), null);
  assert.equal(registerDisbursement(approved, auth).status, 'stale-authorization');
  assert.equal(restoreFinance(approved), false);
  assert.equal(approved.disbursements, undefined);
});

test('la fecha original se conserva entre días y el calendario desembolsado sobrevive al vencimiento', (t) => {
  useCatalogDate(t);
  const state = request();
  t.mock.timers.setTime(expiry - 1);
  for (const id of voters) assert.ok(demo.recordVote(state, id, 1, 1, 'approve'));
  assert.ok(registerDisbursement(state).created);
  const account = getLoanAccount(state, 'diana');
  assert.equal(account.next.dueDate, '2026-12-24');
  t.mock.timers.setTime(expiry);
  const saved = JSON.parse(JSON.stringify(state));
  assert.ok(demo.isStoredDemoState(saved));
  assert.equal(getDisbursementStatus(saved).status, 'recorded');
  assert.deepEqual(getLoanAccount(saved, 'diana'), account);
  assert.ok(payNextInstallment(saved, 'diana', { ...account, number: 1 }));
  assert.equal(getLoanAccount(saved, 'diana').outstandingCop, 242984);
  saved.sent.application.schedule[0].interestCop++;
  assert.equal(demo.isStoredDemoState(saved), false);
  assert.equal(getLoanAccount(saved, 'diana'), null);
});
