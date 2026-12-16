// Run while the server is running. It creates test employees, so use it on a development database.
require('dotenv').config();
const assert = require('assert');
const API = process.env.API_URL || `http://localhost:${process.env.PORT || 5000}/api`;

const call = async (method, path, token, body) => {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body)
  });
  return { status: res.status, ...(await res.json()) };
};
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const check = (name, actual, expected) => { assert.deepStrictEqual(actual, expected, name); console.log('PASS', name); };

(async () => {
  const emp = await call('POST', '/auth/register', null, { name: 'Test', email: `test${Date.now()}@example.com`, password: 'secret123', role: 'MANAGER' });
  check('register creates an EMPLOYEE only', emp.user.role, 'EMPLOYEE');
  const mgr = await call('POST', '/auth/login', null, { email: process.env.MANAGER_EMAIL, password: process.env.MANAGER_PASSWORD });
  check('manager login', mgr.status, 200);
  check('no token blocked', (await call('GET', '/leaves/all')).status, 401);
  check('employee blocked from manager API', (await call('GET', '/leaves/all', emp.token)).status, 403);

  const apply = (from, to) => call('POST', '/leaves/apply', emp.token, { startDate: day(from), endDate: day(to), reason: 'Test' });
  check('end before start', (await apply(10, 8)).status, 400);
  check('past date', (await apply(-5, -4)).status, 400);
  check('more than balance', (await apply(10, 40)).status, 400);
  const parallel = await Promise.all([apply(5, 16), apply(5, 16)]);
  check('parallel duplicate applications', parallel.map((r) => r.status).sort(), [201, 409]);
  const first = parallel.find((r) => r.status === 201).leave;
  const second = (await apply(30, 41)).leave;

  check('employee cannot approve', (await call('PATCH', `/leaves/${first._id}/approve`, emp.token)).status, 403);
  const twice = await Promise.all([1, 2].map(() => call('PATCH', `/leaves/${first._id}/approve`, mgr.token)));
  check('double approval', twice.map((r) => r.status).sort(), [200, 409]);
  check('deducted once', (await call('GET', '/leaves/balance', emp.token)).leaveBalance, 8);
  const low = await call('PATCH', `/leaves/${second._id}/approve`, mgr.token);
  check('low balance is rejected', [low.status, low.leave.status], [409, 'Rejected']);
  const third = (await apply(50, 51)).leave;
  check('reject', (await call('PATCH', `/leaves/${third._id}/reject`, mgr.token)).leave.status, 'Rejected');
  check('rejecting keeps balance', (await call('GET', '/leaves/balance', emp.token)).leaveBalance, 8);
  console.log('\nAll tests passed');
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
