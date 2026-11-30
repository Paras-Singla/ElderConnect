import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import { connectDB, closeDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Activity } from '../src/models/Activity.js';
import { Group } from '../src/models/Group.js';
import { SeniorProfile } from '../src/models/SeniorProfile.js';
import { Booking } from '../src/models/Booking.js';
import { Payment } from '../src/models/Payment.js';
import { SOSAlert } from '../src/models/SOSAlert.js';
import { bootstrapProductionAdmins, INITIAL_ADMINS } from '../src/seed/bootstrapProduction.js';

let authToken = '';
let adminToken = '';
let seniorProfileId = '';
let testActivityId = '';
let testGroupId = '';
let testBookingId = '';

beforeAll(async () => {
  await connectDB();
  await bootstrapProductionAdmins();
});

afterAll(async () => {
  await closeDB();
});

describe('1. Health Check Endpoint', () => {
  it('GET /health should return 200 and healthy status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
  });

  it('GET /api/health should return 200', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
  });
});

describe('2. Authentication Module (M1)', () => {
  it('POST /api/auth/register should register a new senior citizen', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Om Prakash Verma',
        email: 'omprakash.test@elderconnect.demo',
        password: 'Password@123',
        role: 'senior',
        phone: '+91 98140 99881',
        age: 72,
        gender: 'Male',
        neighborhood: 'Baradari Gardens',
        address: '#45, Baradari Gardens, Patiala',
        mobilityLevel: 'Independent',
        interests: ['Gardening', 'Classical Music'],
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.role).toBe('senior');

    authToken = res.body.token;

    const profile = await SeniorProfile.findOne({ userId: res.body.user._id });
    if (profile) {
      seniorProfileId = profile._id.toString();
    }
  });

  it('POST /api/auth/register should reject public registration for admin role', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Dr. Test Administrator',
        email: 'admintest@elderconnect.demo',
        password: 'AdminPassword@123',
        role: 'admin',
        phone: '+91 98140 11000',
        neighborhood: 'Central Office',
      });

    // Forbidden or Bad Request per validation
    expect([400, 403]).toContain(res.status);
    expect(res.body.success).toBe(false);
  });

  it('Admin login works for bootstrapped administrative account', async () => {
    // Bootstrap admin user directly to test backend administrative APIs
    await User.deleteOne({ email: 'admintest@elderconnect.demo' });
    await User.create({
      name: 'Dr. Test Administrator',
      email: 'admintest@elderconnect.demo',
      password: 'AdminPassword@123',
      role: 'admin',
      phone: '+91 98140 11000',
      isEmailVerified: true,
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admintest@elderconnect.demo',
        password: 'AdminPassword@123',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.role).toBe('admin');
    expect(res.body.token).toBeDefined();
    adminToken = res.body.token;
  });

  it('POST /api/auth/login should authenticate with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'omprakash.test@elderconnect.demo',
        password: 'Password@123',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('omprakash.test@elderconnect.demo');
  });

  it('POST /api/auth/login should reject incorrect password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'omprakash.test@elderconnect.demo',
        password: 'WrongPassword999',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/auth/me should return current user profile with token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('omprakash.test@elderconnect.demo');
  });
});

describe('3. Activity Management Module (M2)', () => {
  it('POST /api/activities should create an activity (Admin only)', async () => {
    const res = await request(app)
      .post('/api/activities')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Morning Park Walk & Laughter Yoga Test',
        category: 'Morning Park Walk',
        description: 'Gentle morning walk through Baradari Gardens with laughter yoga.',
        date: '2026-12-10',
        time: '07:30 AM - 09:30 AM',
        venue: 'Baradari Gardens, Patiala',
        locality: 'Baradari Gardens',
        price: 150,
        totalSeats: 20,
        mobilityRequirement: 'Wheelchair Friendly',
        status: 'Published',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    testActivityId = res.body.data._id;
  });

  it('GET /api/activities should list published activities', async () => {
    const res = await request(app).get('/api/activities');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.data)).toBe(true);
    expect(res.body.count).toBeGreaterThan(0);
  });

  it('GET /api/activities/:id should return single activity details', async () => {
    const res = await request(app).get(`/api/activities/${testActivityId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.title).toContain('Morning Park Walk');
  });
});

describe('4. Group Formation & Peer Matching (M3)', () => {
  it('POST /api/groups should create a group for an activity', async () => {
    const res = await request(app)
      .post('/api/groups')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        activityId: testActivityId,
        groupName: 'Baradari Morning Circle',
        locality: 'Baradari Gardens',
        preferredSize: 5,
        type: 'Public',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    testGroupId = res.body.data._id;
  });

  it('POST /api/groups/:id/match-score should compute 30/30/25/15 weighted compatibility score', async () => {
    const res = await request(app)
      .post(`/api/groups/${testGroupId}/match-score`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        seniorId: seniorProfileId,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.totalScore).toBeGreaterThanOrEqual(0);
    expect(res.body.data.totalScore).toBeLessThanOrEqual(100);
    expect(res.body.data.breakdown).toBeDefined();
    expect(res.body.data.breakdown.localityScore).toBeDefined(); // 30% weight
    expect(res.body.data.breakdown.mobilityScore).toBeDefined(); // 25% weight
    expect(res.body.data.breakdown.interestsScore).toBeDefined(); // 30% weight
    expect(res.body.data.breakdown.ageScore).toBeDefined(); // 15% weight
  });
});

describe('5. Bookings, Payments & Receipts (M4)', () => {
  it('POST /api/bookings should reserve a seat for an activity', async () => {
    const res = await request(app)
      .post('/api/bookings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        activityId: testActivityId,
        groupId: testGroupId,
        seniorId: seniorProfileId,
        date: '2026-12-10',
        time: '07:30 AM',
        venue: 'Baradari Gardens, Patiala',
        seatsBooked: 1,
        amount: 250,
        paymentMode: 'UPI',
        simulatePaymentSuccess: false,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.bookingCode).toBeDefined();
    testBookingId = res.body.data._id || res.body.data.booking._id;
  });

  it('POST /api/payments should process simulated payment and confirm booking', async () => {
    const res = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        bookingId: testBookingId,
        mode: 'UPI',
        amount: 250,
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.paymentCode).toBeDefined();
    expect(res.body.data.gatewayTransactionId).toBeDefined();

    // Verify booking status was updated to Confirmed
    const booking = await Booking.findById(testBookingId);
    expect(booking.paymentStatus).toBe('Paid');
    expect(booking.bookingStatus).toBe('Confirmed');
  });

  it('GET /api/payments should return user payment history', async () => {
    const res = await request(app)
      .get('/api/payments')
      .set('Authorization', `Bearer ${authToken}`);

    expect(res.status).toBe(200);
    expect(res.body.count).toBeGreaterThan(0);
  });
});

describe('6. Emergency SOS Alert Dispatch (M6)', () => {
  let sosIncidentId = '';

  it('POST /api/sos/trigger should trigger immediate emergency alert', async () => {
    const res = await request(app)
      .post('/api/sos/trigger')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        seniorId: seniorProfileId,
        location: 'Baradari Gardens Pavilion (GPS: 30.3398 N, 76.3869 E)',
        reason: 'Senior reported feeling dizzy after morning walk',
        batteryLevel: '85%',
        networkStatus: 'Strong 4G',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.incidentCode).toBeDefined();
    expect(res.body.data.status).toBe('Active');
    sosIncidentId = res.body.data._id;
  });

  it('GET /api/sos/active should return active emergency alerts for caretakers and admins', async () => {
    const res = await request(app)
      .get('/api/sos/active')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.count).toBeGreaterThan(0);
  });

  it('PATCH /api/sos/:id/acknowledge should allow caretaker/admin to acknowledge', async () => {
    const res = await request(app)
      .patch(`/api/sos/${sosIncidentId}/acknowledge`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('Acknowledged');
  });

  it('PATCH /api/sos/:id/status should update status to Resolved', async () => {
    const res = await request(app)
      .patch(`/api/sos/${sosIncidentId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'Resolved',
        notes: 'Medical team checked vitals. BP 120/80. Rested and reunited with family.',
      });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('Resolved');
  });
});

describe('7. Enterprise Security, Validation & Role Authorization (Negative Tests)', () => {
  it('POST /api/auth/register should reject registration with invalid email format', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Bad Email User',
        email: 'invalid-email-string',
        password: 'Pass123Password',
        role: 'senior',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors).toBeDefined();
  });

  it('POST /api/auth/login should reject non-existent user credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nobody.registered@elderconnect.demo',
        password: 'RandomPassword@999',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/activities should deny activity creation by non-admin roles (403 Forbidden)', async () => {
    const res = await request(app)
      .post('/api/activities')
      .set('Authorization', `Bearer ${authToken}`) // Senior token
      .send({
        title: 'Unauthorized Activity by Senior',
        category: 'Outing',
        price: 200,
      });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/admin/stats should reject access from non-admin accounts (403 Forbidden)', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${authToken}`); // Senior token

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/admin/stats should succeed for authenticated admin and return operational metrics', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.users).toBeDefined();
    expect(res.body.data.operations).toBeDefined();
  });

  it('POST /api/auth/refresh should reject request when no refresh token is provided', async () => {
    const res = await request(app).post('/api/auth/refresh').send({});
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});

describe('8. Five Team Administrator Accounts & Password Lifecycle', () => {
  it('should authenticate each of the 5 project team administrators and enforce mustChangePassword flag', async () => {
    for (const admin of INITIAL_ADMINS) {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: admin.email,
          password: admin.initialPassword,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.role).toBe('admin');
      expect(res.body.user.name).toBe(admin.name);
      expect(res.body.user.mustChangePassword).toBe(true);
      expect(res.body.token).toBeDefined();
    }
  });

  it('POST /api/auth/change-password should reject password changes with short passwords (< 8 chars)', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'paras.admin@elderconnect.in',
        password: 'Paras@Admin2026!',
      });
    const token = loginRes.body.token;

    const res = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'Paras@Admin2026!',
        newPassword: 'short',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/auth/change-password should reject password changes with incorrect current password', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'paras.admin@elderconnect.in',
        password: 'Paras@Admin2026!',
      });
    const token = loginRes.body.token;

    const res = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'IncorrectOldPassword123!',
        newPassword: 'NewSecurePassword@2026!',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/auth/change-password should succeed for valid credentials and clear mustChangePassword', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'paras.admin@elderconnect.in',
        password: 'Paras@Admin2026!',
      });
    const token = loginRes.body.token;

    const changeRes = await request(app)
      .post('/api/auth/change-password')
      .set('Authorization', `Bearer ${token}`)
      .send({
        currentPassword: 'Paras@Admin2026!',
        newPassword: 'ParasNewSecurePassword@2026!',
      });

    expect(changeRes.status).toBe(200);
    expect(changeRes.body.success).toBe(true);

    // Verify GET /api/auth/me shows mustChangePassword is now false
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.mustChangePassword).toBe(false);

    // Verify login with new password succeeds
    const newLoginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'paras.admin@elderconnect.in',
        password: 'ParasNewSecurePassword@2026!',
      });

    expect(newLoginRes.status).toBe(200);
    expect(newLoginRes.body.success).toBe(true);

    // Verify old password is now rejected
    const oldLoginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'paras.admin@elderconnect.in',
        password: 'Paras@Admin2026!',
      });

    expect(oldLoginRes.status).toBe(401);
  });
});
