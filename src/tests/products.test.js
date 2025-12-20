import request from 'supertest';
import app from '../../app.js';

describe('Products API', () => {

  describe('POST /api/v1/products', () => {

    it('should create product (admin)', async () => {
      const res = await request(app)
        .post('/api/v1/products')
        .set('X-User-Role', 'admin')
        .send({
          sku: 'TEST-001',
          name: 'Test Product',
          description: 'Test desc',
          category: 'Electronics',
          type: 'public',
          price: 100,
          discountPrice: 80,
          quantity: 10
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.sku).toBe('TEST-001');
    });

    it('should fail if user is not admin', async () => {
      const res = await request(app)
        .post('/api/v1/products')
        .set('X-User-Role', 'user')
        .send({});

      expect(res.statusCode).toBe(403);
    });
  });

});
describe('GET /api/v1/products', () => {

  it('user should see public products only', async () => {
    // create product as admin
    await request(app)
      .post('/api/v1/products')
      .set('X-User-Role', 'admin')
      .send({
        sku: 'PUB-1',
        name: 'Public Product',
        category: 'Tech',
        type: 'public',
        price: 50,
        quantity: 5
      });

    const res = await request(app)
      .get('/api/v1/products')
      .set('X-User-Role', 'user');

    expect(res.statusCode).toBe(200);
    expect(res.body.data.length).toBe(1);
  });

});


it('should fail on invalid price', async () => {
  const res = await request(app)
    .post('/api/v1/products')
    .set('X-User-Role', 'admin')
    .send({
      sku: 'BAD-1',
      name: 'Bad Product',
      category: 'Test',
      type: 'public',
      price: -100,
      quantity: 5
    });

  expect(res.statusCode).toBe(400);
  expect(res.body.error.code).toBe('VALIDATION_ERROR');
});

describe('Product detail, update, delete and stats', () => {
  it('should retrieve product by id and respect visibility', async () => {
    // public product
    const pubRes = await request(app)
      .post('/api/v1/products')
      .set('X-User-Role', 'admin')
      .send({
        sku: 'DETAIL-1',
        name: 'Detail Public',
        category: 'Misc',
        type: 'public',
        price: 10,
        quantity: 1
      });

    const pubId = pubRes.body.data._id;

    const getPub = await request(app)
      .get(`/api/v1/products/${pubId}`)
      .set('X-User-Role', 'user');

    expect(getPub.statusCode).toBe(200);
    expect(getPub.body.data.sku).toBe('DETAIL-1');

    // private product
    const prvRes = await request(app)
      .post('/api/v1/products')
      .set('X-User-Role', 'admin')
      .send({
        sku: 'DETAIL-2',
        name: 'Detail Private',
        category: 'Misc',
        type: 'private',
        price: 20,
        quantity: 2
      });

    const prvId = prvRes.body.data._id;

    const getPrvAsUser = await request(app)
      .get(`/api/v1/products/${prvId}`)
      .set('X-User-Role', 'user');

    expect(getPrvAsUser.statusCode).toBe(404);

    const getPrvAsAdmin = await request(app)
      .get(`/api/v1/products/${prvId}`)
      .set('X-User-Role', 'admin');

    expect(getPrvAsAdmin.statusCode).toBe(200);
  });

  it('should update and delete product (admin only)', async () => {
    const create = await request(app)
      .post('/api/v1/products')
      .set('X-User-Role', 'admin')
      .send({
        sku: 'UPD-1',
        name: 'To Update',
        category: 'Cat',
        type: 'public',
        price: 5,
        quantity: 1
      });

    const id = create.body.data._id;

    const update = await request(app)
      .put(`/api/v1/products/${id}`)
      .set('X-User-Role', 'admin')
      .send({ name: 'Updated Name' });

    expect(update.statusCode).toBe(200);
    expect(update.body.data.name).toBe('Updated Name');

    // non-admin cannot update
    const updateFail = await request(app)
      .put(`/api/v1/products/${id}`)
      .set('X-User-Role', 'user')
      .send({ name: 'Hacker' });

    expect(updateFail.statusCode).toBe(403);

    // delete as admin
    const del = await request(app)
      .delete(`/api/v1/products/${id}`)
      .set('X-User-Role', 'admin');

    expect(del.statusCode).toBe(200);

    // gone
    const gone = await request(app)
      .get(`/api/v1/products/${id}`)
      .set('X-User-Role', 'admin');

    expect(gone.statusCode).toBe(404);
  });

  it('should return stats for products', async () => {
    // create some products
    await request(app)
      .post('/api/v1/products')
      .set('X-User-Role', 'admin')
      .send({ sku: 'S-1', name: 'S1', category: 'A', type: 'public', price: 10, quantity: 2 });

    await request(app)
      .post('/api/v1/products')
      .set('X-User-Role', 'admin')
      .send({ sku: 'S-2', name: 'S2', category: 'A', type: 'private', price: 20, quantity: 1, discountPrice: 15 });

    // sanity-check that products exist via listing endpoint
    const list = await request(app)
      .get('/api/v1/products')
      .set('X-User-Role', 'admin');

    expect(list.statusCode).toBe(200);

    const res = await request(app)
      .get('/api/v1/products/stats')
      .set('X-User-Role', 'admin');

    expect(res.statusCode).toBe(200);
    expect(typeof res.body.data.totalProducts).toBe('number');
    expect(typeof res.body.data.totalInventoryValue).toBe('number');
    expect(Array.isArray(res.body.data.productsByType)).toBe(true);
  });
});
