import request from 'supertest';
import { app } from '../index';
import { prisma } from '@reportharvest/database';

describe('Authentication - Registration', () => {
  const validRegisterData = {
    email: 'test@example.com',
    password: 'securePassword123',
    name: 'Test User',
    organizationName: 'Test Organization',
  };

  beforeAll(async () => {
    // Clear test data before running tests
    try {
      await prisma.refreshToken.deleteMany({});
      await prisma.user.deleteMany({});
      await prisma.organization.deleteMany({});
    } catch (err) {
      // Tables might not exist yet
    }
  });

  afterAll(async () => {
    // Clean up after tests
    try {
      await prisma.refreshToken.deleteMany({});
      await prisma.user.deleteMany({});
      await prisma.organization.deleteMany({});
    } catch (err) {
      // Ignore cleanup errors
    }
  });

  describe('POST /api/auth/register', () => {
    it('should successfully register a new user', async () => {
      const uniqueEmail = `unique-${Date.now()}@example.com`;
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...validRegisterData,
          email: uniqueEmail,
        })
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveProperty('user');
      expect(response.body.data).toHaveProperty('accessToken');
      expect(response.body.data).toHaveProperty('refreshToken');
      expect(response.body.data.user.email).toBe(uniqueEmail);
      expect(response.body.data.user.name).toBe(validRegisterData.name);
      expect(response.body.data.user.role).toBe('ADMIN');
    });

    it('should reject duplicate email', async () => {
      const timestamp = Date.now();
      const uniqueEmail = `duplicate-test-${timestamp}@example.com`;
      const registerData = {
        email: uniqueEmail,
        password: 'securePassword123',
        name: 'Test User',
        organizationName: `TestOrg-${timestamp}`,
      };

      // Register first user
      await request(app)
        .post('/api/auth/register')
        .send(registerData)
        .expect(201);

      // Try to register with same email (different org name)
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...registerData,
          organizationName: `TestOrg2-${timestamp}`,
        })
        .expect(409);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('RESOURCE_ALREADY_EXISTS');
    });

    it('should reject invalid email format', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...validRegisterData,
          email: 'invalid-email',
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject password shorter than 8 characters', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...validRegisterData,
          password: 'short',
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should reject missing required fields', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          // missing password, name, organizationName
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('should create organization on registration', async () => {
      const uniqueOrgName = `TestOrg-${Date.now()}`;
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          ...validRegisterData,
          email: `unique-${Date.now()}@example.com`,
          organizationName: uniqueOrgName,
        })
        .expect(201);

      const org = await prisma.organization.findUnique({
        where: { name: uniqueOrgName },
      });

      expect(org).toBeDefined();
      expect(org?.name).toBe(uniqueOrgName);
    });

    it('should return valid JWT tokens', async () => {
      const timestamp = Date.now();
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          email: `jwt-test-${timestamp}@example.com`,
          password: 'securePassword123',
          name: 'JWT Test User',
          organizationName: `JWTTestOrg-${timestamp}`,
        })
        .expect(201);

      const { accessToken, refreshToken } = response.body.data;

      expect(accessToken).toBeDefined();
      expect(refreshToken).toBeDefined();
      expect(typeof accessToken).toBe('string');
      expect(typeof refreshToken).toBe('string');
      expect(accessToken.split('.').length).toBe(3); // JWT format
      expect(refreshToken.split('.').length).toBe(3); // JWT format
    });
  });
});
