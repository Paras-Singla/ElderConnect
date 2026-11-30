export const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'ElderConnect REST API Documentation',
    version: '1.0.0',
    description:
      'Comprehensive REST API documentation for the ElderConnect Senior Citizen Engagement and Mobility Platform. Built with Node.js, Express.js, MongoDB, JWT, and Socket.IO.',
    contact: {
      name: 'ElderConnect Engineering Team',
      email: 'tech@elderconnect.org',
    },
  },
  servers: [
    {
      url: 'http://localhost:5000',
      description: 'Local Development Server',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  security: [{ bearerAuth: [] }],
  tags: [
    { name: 'Authentication', description: 'User login, registration, password recovery and session management' },
    { name: 'Activities', description: 'Explore, filter, create and manage senior group activities' },
    { name: 'Groups', description: 'Group formation, AI compatibility matching (30/30/25/15), and memberships' },
    { name: 'Bookings', description: 'Activity reservations, seat management, emergency contact validation' },
    { name: 'Payments', description: 'Simulated payment gateway, refunds (48h/24-48h policy), and receipts' },
    { name: 'Transport', description: 'Driver trips, multi-stop pickup check-in/out, live status updates' },
    { name: 'Messages', description: 'Real-time group chat and communication' },
    { name: 'Medications', description: 'Medication reminders, schedules, and adherence tracking' },
    { name: 'SOS Alerts', description: 'Emergency SOS incident dispatch, acknowledgment, and resolution' },
    { name: 'Admin', description: 'Platform statistics, verifications review, analytics and audit logs' },
  ],
  paths: {
    '/api/auth/register': {
      post: {
        tags: ['Authentication'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password', 'role'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string' },
                  password: { type: 'string' },
                  role: { type: 'string', enum: ['senior', 'family', 'caretaker', 'driver', 'admin'] },
                  mobile: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'User registered successfully' } },
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Authentication'],
        summary: 'Log in with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Authenticated successfully with token' } },
      },
    },
    '/api/auth/me': {
      get: {
        tags: ['Authentication'],
        summary: 'Get current user profile',
        responses: { 200: { description: 'Current user profile details' } },
      },
    },
    '/api/activities': {
      get: {
        tags: ['Activities'],
        summary: 'List all published activities with filters',
        parameters: [
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'locality', in: 'query', schema: { type: 'string' } },
          { name: 'intensity', in: 'query', schema: { type: 'string' } },
          { name: 'wheelchairAccessible', in: 'query', schema: { type: 'boolean' } },
        ],
        responses: { 200: { description: 'List of activities' } },
      },
      post: {
        tags: ['Activities'],
        summary: 'Create a new activity (Admin only)',
        responses: { 201: { description: 'Activity created' } },
      },
    },
    '/api/groups': {
      get: {
        tags: ['Groups'],
        summary: 'List groups for activities',
        responses: { 200: { description: 'List of groups' } },
      },
      post: {
        tags: ['Groups'],
        summary: 'Form a new outing group',
        responses: { 201: { description: 'Group created' } },
      },
    },
    '/api/groups/{id}/join': {
      post: {
        tags: ['Groups'],
        summary: 'Join an existing group with compatibility scoring',
        responses: { 200: { description: 'Joined group successfully' } },
      },
    },
    '/api/bookings': {
      get: {
        tags: ['Bookings'],
        summary: 'Get user or all bookings',
        responses: { 200: { description: 'List of bookings' } },
      },
      post: {
        tags: ['Bookings'],
        summary: 'Create a new activity booking',
        responses: { 201: { description: 'Booking created with bookingCode' } },
      },
    },
    '/api/payments': {
      get: {
        tags: ['Payments'],
        summary: 'List user or all payments',
        responses: { 200: { description: 'Payments history' } },
      },
      post: {
        tags: ['Payments'],
        summary: 'Process simulated payment for booking',
        responses: { 201: { description: 'Payment successful' } },
      },
    },
    '/api/payments/{id}/receipt': {
      get: {
        tags: ['Payments'],
        summary: 'Get printable receipt details',
        responses: { 200: { description: 'Receipt data' } },
      },
    },
    '/api/transport': {
      get: {
        tags: ['Transport'],
        summary: 'Get transport trips and assignments',
        responses: { 200: { description: 'List of transport trips' } },
      },
    },
    '/api/transport/{id}/stops/{stopId}': {
      patch: {
        tags: ['Transport'],
        summary: 'Update senior boarding / drop-off status',
        responses: { 200: { description: 'Stop status updated' } },
      },
    },
    '/api/messages/group/{groupId}': {
      get: {
        tags: ['Messages'],
        summary: 'Get group chat messages',
        responses: { 200: { description: 'Group chat history' } },
      },
      post: {
        tags: ['Messages'],
        summary: 'Send group chat message',
        responses: { 201: { description: 'Message sent' } },
      },
    },
    '/api/medications': {
      get: {
        tags: ['Medications'],
        summary: 'Get medication schedules',
        responses: { 200: { description: 'Schedules list' } },
      },
      post: {
        tags: ['Medications'],
        summary: 'Add medication reminder',
        responses: { 201: { description: 'Reminder created' } },
      },
    },
    '/api/sos/trigger': {
      post: {
        tags: ['SOS Alerts'],
        summary: 'Trigger high-priority Emergency SOS alert',
        responses: { 201: { description: 'SOS broadcasted immediately to team' } },
      },
    },
    '/api/admin/stats': {
      get: {
        tags: ['Admin'],
        summary: 'Get full operational platform statistics',
        responses: { 200: { description: 'Platform stats' } },
      },
    },
  },
};
