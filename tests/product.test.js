const { describe, it, expect, beforeAll, afterAll } = require('bun:test');
const app = require('../src/app');
const { products } = require('../src/controllers/productController');

let server;
const BASE_URL = 'http://localhost:3002';

beforeAll(() => {
  server = app.listen(3002);
});

afterAll(() => {
  server.close();
});

describe('Product API', () => {
  describe('GET /product', () => {
    it('should return all products with success status', async () => {
      const response = await fetch(`${BASE_URL}/product`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toHaveLength(products.length);
    });

    it('should return products with correct structure', async () => {
      const response = await fetch(`${BASE_URL}/product`);
      const data = await response.json();
      const product = data.data[0];
      
      expect(product).toHaveProperty('id');
      expect(product).toHaveProperty('name');
      expect(product).toHaveProperty('price');
      expect(product).toHaveProperty('description');
    });
  });

  describe('GET /product/:id', () => {
    it('should return a specific product by ID', async () => {
      const response = await fetch(`${BASE_URL}/product/1`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data.id).toBe(1);
      expect(data.data.name).toBe('Laptop');
    });

    it('should return 404 for non-existent product', async () => {
      const response = await fetch(`${BASE_URL}/product/999`);
      const data = await response.json();
      
      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Product not found');
    });
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await fetch(`${BASE_URL}/health`);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(data.status).toBe('ok');
    });
  });
});
