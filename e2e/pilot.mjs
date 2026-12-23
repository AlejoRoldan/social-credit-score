import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import pg from 'pg';
import { createPilot } from '../backend/pilot.mjs';
import { serve } from '../backend/server.mjs';
import { launchBrowser } from './browser.mjs';

const database = new URL(process.env.PILOT_TEST_DATABASE_URL);
assert.equal(database.hostname, '127.0.0.1');
assert.equal(database.pathname, '/entrevecinos_pilot_test');

test('diez cuentas como máximo, solicitud privada, invitaciones y feedback', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const admin = new pg.Pool({ connectionString: database.href });
  t.after(() => admin.end());
  const schema = await readFile(new URL('../backend/staging/pilot.sql', import.meta.url), 'utf8');
  await admin.query(schema);
  await admin.query("ALTER ROLE entrevecinos_pilot_app PASSWORD 'solo-para-prueba-local'");
  const { rows: [cohort] } = await admin.query(await readFile(new URL('../backend/staging/pilot-cohort.sql', import.meta.url), 'utf8'));
  assert.equal(cohort.capacity, 10);
  database.username = 'entrevecinos_pilot_app';
  database.password = 'solo-para-prueba-local';
  const pool = new pg.Pool({ connectionString: database.href });
  t.after(() => pool.end());

  const authUsers = new Map();
  const codes = new Map();
  const sent = new Map();
  const failedSends = new Set();
  const provider = createServer(async (request, response) => {
    let data = '';
    for await (const chunk of request) data += chunk;
    const { email, token, create_user } = JSON.parse(data);
    response.setHeader('Content-Type', 'application/json');
    if (request.url === '/auth/v1/otp') {
      if (failedSends.delete(email)) return response.writeHead(503).end('{}');
      if (!authUsers.has(email) && create_user) authUsers.set(email, randomUUID());
      const count = (sent.get(email) ?? 0) + 1;
      sent.set(email, count);
      codes.set(email, { token: String(123455 + count), expiresAt: Date.now() + 3600_000 });
      response.end('{}');
    } else if (request.url === '/auth/v1/verify') {
      const active = codes.get(email);
      if (!active || active.token !== token || active.expiresAt <= Date.now()) {
        return response.writeHead(403).end(JSON.stringify({ error_code: 'otp_expired' }));
      }
      codes.delete(email);
      response.end(JSON.stringify({ user: { id: authUsers.get(email), email, email_confirmed_at: new Date().toISOString() } }));
    } else response.writeHead(400).end('{}');
  });
  await new Promise((resolve) => provider.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise((resolve) => provider.close(resolve)));
  let pilot;
  const server = await serve(0, { pilot: { handle: (...args) => pilot.handle(...args) } });
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const origin = base;
  pilot = createPilot({ pool, origin, supabaseUrl: `http://127.0.0.1:${provider.address().port}`,
    supabaseKey: 'publica-de-prueba', privacyUrl: `${origin}/piloto/privacidad`, noticeVersion: 'prueba-1',
    privacyContact: { name: 'Equipo de prueba', email: 'privacidad@example.test' } });
  assert.equal((await fetch(`${base}/piloto`)).status, 200);
  assert.equal((await fetch(`${base}/pilot.mjs`)).status, 200);

  const request = (path, body, cookie, requestOrigin = origin) => fetch(`${base}/api/pilot/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', Origin: requestOrigin, ...(cookie && { Cookie: cookie }) },
    body: body && JSON.stringify(body),
  });
  const account = (id) => ({ email: `vecino${id}@example.test`, name: `Vecino ${id}`, consent: true,
    invitation: cohort.codigo_de_inscripcion });
  const register = async (id) => {
    assert.equal((await request('auth-start', account(id))).status, 200);
    return request('auth-finish', { ...account(id), code: '123456' });
  };
  assert.equal((await request('auth-start', { ...account(0), invitation: '' })).status, 403);
  assert.equal((await request('auth-start', account(0), undefined, 'https://otro.example')).status, 403);
  assert.equal((await request('state')).status, 401);
  const alice = await register(1);
  const luz = await register(2);
  assert.equal(alice.status, 200, await alice.clone().text());
  assert.equal(luz.status, 200, await luz.clone().text());
  const replayed = await request('auth-finish', { email: account(1).email, code: '123456' });
  assert.equal(replayed.status, 400);
  assert.equal(replayed.headers.get('set-cookie'), null);
  assert.equal((await replayed.json()).code, 'code_unusable');
  assert.match(alice.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/);
  const aliceCookie = alice.headers.get('set-cookie').split(';')[0];
  const luzCookie = luz.headers.get('set-cookie').split(';')[0];
  const state = async (cookie) => (await request('state', undefined, cookie)).json();

  assert.equal((await request('application', { scenario: 'inventario', amount: 200000, weeks: 4 }, aliceCookie)).status, 200);
  assert.equal((await state(aliceCookie)).application.amount_cop, 200000);
  assert.equal((await state(luzCookie)).application, undefined);
  assert.equal((await request('circle', { name: 'Vecinos del piloto' }, aliceCookie)).status, 200);
  const { circle } = await state(aliceCookie);
  assert.equal((await state(luzCookie)).circle, undefined);
  assert.equal((await request('circle-preview', { invitation: circle.id }, luzCookie)).status, 404);
  const invite = { invitation: circle.invitation };
  assert.equal((await request('circle-preview', invite, luzCookie)).status, 404);
  assert.equal((await request('circle-response', { ...invite, accepted: true }, luzCookie)).status, 404);
  assert.equal((await request('circle-invite', { email: account(2).email }, luzCookie)).status, 404);
  assert.equal((await request('circle-invite', { email: account(1).email }, aliceCookie)).status, 400);
  assert.equal((await request('circle-invite', { email: account(99).email }, aliceCookie)).status, 404);
  const repeated = await Promise.all(Array.from({ length: 2 }, () => request('circle-invite', { email: account(2).email }, aliceCookie)));
  assert.deepEqual(repeated.map(({ status }) => status), [200, 200]);
  assert.deepEqual((await state(aliceCookie)).circle.responses, [{ display_name: 'Vecino 2', accepted: null }]);
  assert.deepEqual((await state(luzCookie)).invitations, [{ name: circle.name, invitation: circle.invitation, owner: 'Vecino 1', accepted: null }]);
  assert.deepEqual((await state(luzCookie)).memberships, []);
  const preview = await request('circle-preview', invite, luzCookie);
  assert.equal((await preview.json()).name, 'Vecinos del piloto');
  assert.equal((await request('circle-response', { ...invite, accepted: true }, luzCookie)).status, 200);
  assert.equal((await request('circle-response', { ...invite, accepted: false }, luzCookie)).status, 200);
  assert.equal((await request('circle-invite', { email: account(2).email }, aliceCookie)).status, 200);
  assert.deepEqual((await state(aliceCookie)).circle.responses, [{ display_name: 'Vecino 2', accepted: true }]);
  assert.deepEqual((await state(luzCookie)).memberships, [{ name: 'Vecinos del piloto', accepted: true }]);
  assert.deepEqual((await state(luzCookie)).invitations, []);
  await admin.query(`ALTER TABLE pilot_staging.circle_responses
    ALTER COLUMN accepted SET NOT NULL,
    ALTER COLUMN answered_at SET NOT NULL,
    ALTER COLUMN answered_at SET DEFAULT now()`);
  await admin.query(schema);
  assert.deepEqual((await state(luzCookie)).memberships, [{ name: 'Vecinos del piloto', accepted: true }]);
  assert.equal((await request('feedback', { ease: 4, comment: 'La invitación fue clara' }, luzCookie)).status, 200);
  assert.equal((await state(aliceCookie)).feedback, undefined);
  assert.equal((await state(luzCookie)).feedback.ease, 4);
  assert.equal((await request('logout', {}, aliceCookie)).status, 200);
  assert.equal((await request('state', undefined, aliceCookie)).status, 401);

  const browser = await launchBrowser();
  t.after(() => browser.close());
  const secondBrowser = await launchBrowser();
  t.after(() => secondBrowser.close());
  await t.test('recuperación del código e invitación privada en sesiones móviles independientes', async (mobileTest) => {
    const mobile = await browser.page(mobileTest, 390);
    const recipient = await secondBrowser.page(mobileTest, 320);
    async function openRegistration(page, person, path = '/piloto') {
      await page.open(`${base}${path}#inscripcion=${cohort.codigo_de_inscripcion}`, false, '#entry:not([hidden])');
      await page.type('#sign-in [name="email"]', person.email);
      await page.type('#sign-in [name="name"]', person.name);
      await page.click('#sign-in [name="consent"]');
    }
    const person = account(3);
    const verifyCode = '#sign-in [name="code"]';
    failedSends.add(person.email);
    await openRegistration(mobile, person);
    await mobile.click('#auth-button');
    await mobile.waitVisible('#message:not(:empty)');
    await mobile.text('#message', /No pudimos confirmar el envío/);
    assert.equal(await mobile.visible('#code-field'), false);
    t.mock.timers.tick(60_000);
    await mobile.click('#auth-button');
    await mobile.waitVisible('#code-field');
    await mobile.text('#code-help', /correo no deseado/);
    await mobile.click('#resend');
    await mobile.waitVisible('#message:not(:empty)');
    await mobile.text('#message', /Podrás pedir otro código en 60 segundos/);
    assert.equal(sent.get(person.email), 1);
    await mobile.click('#change-email');
    assert.equal(await mobile.visible('#code-field'), false);
    assert.equal(await mobile.evaluate('document.activeElement.name'), 'email');
    assert.equal(await mobile.evaluate('document.querySelector("[name=consent]").checked'), true);
    await mobile.click('#use-code');
    await mobile.waitVisible('#code-field');
    codes.get(person.email).expiresAt = Date.now();
    await mobile.type(verifyCode, '123456');
    await mobile.click('#auth-button');
    await mobile.waitVisible('#message:not(:empty)');
    await mobile.text('#message', /venció o ya se usó/);
    assert.equal(await mobile.evaluate('document.activeElement.name'), 'code');
    assert.equal(await mobile.evaluate('document.activeElement.value'), '');
    assert.equal(await mobile.evaluate('document.activeElement.getAttribute("aria-invalid")'), 'true');
    t.mock.timers.tick(60_000);
    await mobile.click('#resend');
    await mobile.waitVisible('#message:not(:empty)');
    await mobile.text('#message', /Solicitamos un código/);
    assert.equal(sent.get(person.email), 2);
    await mobile.type(verifyCode, '123457');
    await mobile.click('#auth-button');
    await mobile.waitVisible('#member-name');

    await openRegistration(recipient, account(4));
    await recipient.click('#auth-button');
    await recipient.waitVisible('#code-field');
    await openRegistration(recipient, account(4), '/piloto?recuperar');
    await recipient.click('#use-code');
    await recipient.waitVisible('#code-field');
    await recipient.type(verifyCode, '123456');
    await recipient.click('#auth-button');
    await recipient.waitVisible('#member-name');
    await mobile.text('#member-name', /Vecino 3/);
    await recipient.text('#member-name', /Vecino 4/);
    await recipient.open(`${base}/piloto?reenviada#circulo=${circle.invitation}`, false, '#message:not(:empty)');
    await recipient.text('#message', /no está disponible para tu cuenta/);
    assert.equal(await recipient.visible('#invitations'), false);
    await mobile.type('#circle-form [name="name"]', 'Círculo móvil');
    await mobile.click('#circle-form button');
    await mobile.waitVisible('#circle-name');
    await mobile.text('#circle-name', /Círculo móvil/);
    await mobile.type('#circle-invite-form [name="email"]', account(4).email);
    await mobile.click('#circle-invite-form button');
    await mobile.waitVisible('#circle-responses li');
    await mobile.text('#circle-responses', /Vecino 4 · Invitación pendiente/);
    await recipient.open(`${base}/piloto`, false, '#invitations:not([hidden])');
    await recipient.text('#invitation-list', /Círculo móvil.*Vecino 3/);
    assert.equal(await recipient.evaluate('window.innerWidth'), 320);
    assert.equal(await recipient.evaluate('document.documentElement.scrollWidth === document.documentElement.clientWidth'), true);
    await recipient.click('[data-answer="decline"]');
    await recipient.waitVisible('#memberships li');
    await recipient.text('#invitation-history h2', /Invitaciones que respondí/);
    await recipient.text('#memberships', /Círculo móvil · Invitación declinada/);
    assert.equal(await recipient.evaluate('document.activeElement.id'), 'message');
    await mobile.open(`${base}/piloto?revisar=circulo`, false, '#circle-responses li');
    await mobile.text('#circle-responses', /Vecino 4 · Invitación declinada/);
    await mobile.click('#application-form button');
    await mobile.waitVisible('#application-result');
    await mobile.text('#application-result', /Solicitud de prueba registrada/);
    await mobile.select('#feedback-form [name="ease"]', '5');
    await mobile.click('#feedback-form button');
    await mobile.waitVisible('#feedback-saved');
    await mobile.text('#feedback-saved', /guardada/);
    const draft = 'Me gustaría que el siguiente paso fuera más claro.';
    await mobile.type('#feedback-form [name="comment"]', draft);
    await mobile.waitVisible('#feedback-draft');
    assert.equal(await mobile.visible('#feedback-saved'), false);
    await mobile.type('#circle-invite-form [name="email"]', account(4).email);
    await mobile.click('#circle-invite-form button');
    await mobile.waitVisible('#message:not(:empty)');
    await mobile.text('#message', /Invitación registrada/);
    assert.equal(await mobile.evaluate('document.querySelector("#feedback-form textarea").value'), draft);
    await mobile.click('#feedback-form button');
    await mobile.waitVisible('#feedback-saved');
    assert.equal(await mobile.visible('#feedback-draft'), false);
  });

  const remaining = Array.from({ length: 7 }, (_, i) => account(i + 5));
  for (const body of remaining) assert.equal((await request('auth-start', body)).status, 200);
  const completed = await Promise.all(remaining.map((body) => request('auth-finish', { ...body, code: '123456' })));
  assert.deepEqual(completed.map((response) => response.status).sort(), [200, 200, 200, 200, 200, 200, 409]);
  assert.equal((await admin.query('SELECT count(*)::int AS total FROM pilot_staging.participants')).rows[0].total, 10);
  const returning = { email: account(1).email };
  assert.equal((await request('auth-start', returning)).status, 200);
  assert.equal((await request('auth-finish', { ...returning, code: '123457' })).status, 200);
});
