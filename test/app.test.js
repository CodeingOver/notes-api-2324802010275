const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');

test('GET / trả về thông tin máy chủ', async () => {
  const res = await request(app).get('/');
  assert.strictEqual(res.status, 200);
  assert.ok(res.body.message);
});

test('GET /health phản ánh trạng thái kết nối cơ sở dữ liệu', async () => {
  const dbUp = mongoose.connection.readyState === 1;
  const res = await request(app).get('/health');
  assert.strictEqual(res.status, dbUp ? 200 : 503);
  assert.strictEqual(res.body.status, dbUp ? 'ok' : 'degraded');
  assert.strictEqual(res.body.db, dbUp ? 'up' : 'down');
  assert.ok(res.body.uptimeSec >= 0);
});

test('GET /notes không có token bị từ chối', async () => {
  const res = await request(app).get('/notes');
  assert.strictEqual(res.status, 401);
});

test('Đăng nhập với dữ liệu sai kiểu bị từ chối', async () => {
  const res = await request(app)
    .post('/auth/login')
    .send({ email: { $gt: '' }, password: 'x' });
  assert.strictEqual(res.status, 401);
});

test('Phản hồi có header bảo mật của helmet', async () => {
  const res = await request(app).get('/');
  assert.ok(res.headers['x-content-type-options']);
});
