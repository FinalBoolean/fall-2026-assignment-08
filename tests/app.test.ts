import { describe, it, expect } from 'vitest';
import supertest from 'supertest';
import { app } from '../src/app.js';

const request = supertest(app);

// ============================================================
// Health endpoint — example provided, do not modify
// ============================================================
describe('GET /health', () => {
  it('should return 200 OK', async () => {
    const res = await request.get('/health');
    expect(res.statusCode).toEqual(200);
  });
});

describe.each([
  { route: 'add', positive: 9.5, negative: -3, zero: 3 },
  { route: 'subtract', positive: 5.5, negative: -9, zero: -3 },
  { route: 'multiply', positive: 15, negative: -18, zero: 0 },
  { route: 'divide', positive: 3.75, negative: -2, zero: 0 },
])('GET /api/v1/$route', ({ route, positive, negative, zero }) => {
  const path = `/api/v1/${route}`;

  it.each([
    { a: '7.5', b: '2', result: positive },
    { a: '-6', b: '3', result: negative },
    { a: '0', b: '3', result: zero },
  ])('returns $result for a=$a and b=$b', async ({ a, b, result }) => {
    await request.get(path).query({ a, b }).expect(200, { result });
  });

  it.each([
    ['both operands are missing', ''],
    ['a is missing', 'b=2'],
    ['b is missing', 'a=2'],
    ['a is empty', 'a=&b=2'],
    ['b is whitespace', 'a=2&b=%20'],
    ['a is non-numeric', 'a=abc&b=2'],
    ['b is partially numeric', 'a=2&b=3x'],
    ['a is infinite', 'a=Infinity&b=2'],
    ['a occurs twice', 'a=1&a=2&b=3'],
  ])('returns 400 when %s', async (_, query) => {
    await request.get(path).query(query).expect(400, { error: 'Invalid operands' });
  });
});

describe('division by zero', () => {
  it.each(['0', '-0'])('rejects a divisor of %s', async (b) => {
    await request.get('/api/v1/divide').query({ a: '6', b })
      .expect(400, { error: 'Division by zero' });
  });
});
