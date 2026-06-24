import request from 'supertest';
import app from '../src/app.js';

describe('HTTP API', () => {
  test('GET /health returns service status', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
    expect(response.body.service).toBe('bfhl-hierarchy-api');
    expect(response.body.timestamp).toBeDefined();
  });

  test('POST /bfhl accepts valid payload', async () => {
    const response = await request(app)
      .post('/bfhl')
      .send({ data: ['A->B', 'A->C', 'B->D'] });

    expect(response.status).toBe(200);
    expect(response.body.hierarchies[0].depth).toBe(3);
    expect(response.body.summary.total_trees).toBe(1);
  });

  test('malformed JSON returns consistent error shape', async () => {
    const response = await request(app)
      .post('/bfhl')
      .set('Content-Type', 'application/json')
      .send('{ invalid json');

    expect(response.status).toBe(400);
    expect(response.body.error).toEqual({
      code: 'INVALID_JSON',
      message: 'Request body must be valid JSON.',
    });
  });

  test('missing data field is rejected', async () => {
    const response = await request(app).post('/bfhl').send({});

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('MISSING_DATA');
  });

  test('non-array data is rejected', async () => {
    const response = await request(app).post('/bfhl').send({ data: 'A->B' });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_DATA');
  });

  test('non-string entries are rejected', async () => {
    const response = await request(app).post('/bfhl').send({ data: ['A->B', 42] });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_DATA_ENTRY');
  });

  test('unknown routes return 404 error object', async () => {
    const response = await request(app).get('/missing-route');

    expect(response.status).toBe(404);
    expect(response.body.error).toEqual({
      code: 'NOT_FOUND',
      message: 'The requested route does not exist.',
    });
  });

  test('CORS headers are present for allowed origins', async () => {
    const response = await request(app)
      .options('/bfhl')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST');

    expect(response.headers['access-control-allow-origin']).toBeDefined();
  });

  test('response key order is preserved over HTTP', async () => {
    const response = await request(app).post('/bfhl').send({ data: ['A->B'] });

    expect(Object.keys(response.body)).toEqual([
      'user_id',
      'email_id',
      'college_roll_number',
      'hierarchies',
      'invalid_entries',
      'duplicate_edges',
      'summary',
    ]);
  });
});
