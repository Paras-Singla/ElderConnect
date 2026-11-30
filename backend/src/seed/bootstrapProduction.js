import { connectDB, closeDB } from '../config/db.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * 5 Preconfigured Administrator Accounts for ElderConnect Project Team
 */
export const INITIAL_ADMINS = [
  {
    name: 'Paras Singla',
    email: 'paras.admin@elderconnect.in',
    phone: process.env.ADMIN_PARAS_PHONE || '+91 98140 10001',
    initialPassword: process.env.ADMIN_PARAS_PASS || 'Paras@Admin2026!',
    avatarInitials: 'PS',
    neighborhood: 'Model Town',
  },
  {
    name: 'Gurjeevan Singh',
    email: 'gurjeevan.admin@elderconnect.in',
    phone: process.env.ADMIN_GURJEEVAN_PHONE || '+91 98140 10002',
    initialPassword: process.env.ADMIN_GURJEEVAN_PASS || 'Gurjeevan@Admin2026!',
    avatarInitials: 'GS',
    neighborhood: 'Baradari Gardens',
  },
  {
    name: 'Aditya Singla',
    email: 'aditya.admin@elderconnect.in',
    phone: process.env.ADMIN_ADITYA_PHONE || '+91 98140 10003',
    initialPassword: process.env.ADMIN_ADITYA_PASS || 'Aditya@Admin2026!',
    avatarInitials: 'AS',
    neighborhood: 'Urban Estate',
  },
  {
    name: 'Kavya Singla',
    email: 'kavya.admin@elderconnect.in',
    phone: process.env.ADMIN_KAVYA_PHONE || '+91 98140 10004',
    initialPassword: process.env.ADMIN_KAVYA_PASS || 'Kavya@Admin2026!',
    avatarInitials: 'KS',
    neighborhood: 'Leela Bhawan',
  },
  {
    name: 'Avreet Kaur',
    email: 'avreet.admin@elderconnect.in',
    phone: process.env.ADMIN_AVREET_PHONE || '+91 98140 10005',
    initialPassword: process.env.ADMIN_AVREET_PASS || 'Avreet@Admin2026!',
    avatarInitials: 'AK',
    neighborhood: 'Model Town',
  },
];

/**
 * Production Bootstrap Script
 * Responsibilities:
 * - Connects to MongoDB
 * - Checks for the 5 official administrative accounts
 * - Creates missing administrator accounts with individual bcrypt-hashed passwords
 * - Sets mustChangePassword: true so each admin is prompted to set their private password on first login
 * - NEVER overwrites existing administrator passwords or wipes existing database data
 * - Fully idempotent and safe for repeated runs in production
 */
export const bootstrapProductionAdmins = async () => {
  try {
    console.log('----------------------------------------------------');
    console.log('ELDERCONNECT: INITIALIZING PRODUCTION ADMINISTRATORS');
    console.log('----------------------------------------------------');
    await connectDB();

    const createdAdmins = [];
    const existingAdmins = [];

    for (const adminData of INITIAL_ADMINS) {
      const emailLower = adminData.email.toLowerCase().trim();
      const existing = await User.findOne({ email: emailLower });

      if (existing) {
        existingAdmins.push({
          name: existing.name,
          email: existing.email,
          status: 'Retained (Existing password preserved)',
        });
      } else {
        const created = await User.create({
          name: adminData.name,
          email: emailLower,
          phone: adminData.phone,
          password: adminData.initialPassword,
          role: 'admin',
          neighborhood: adminData.neighborhood,
          city: 'Patiala',
          avatarInitials: adminData.avatarInitials,
          maskedIdRef: 'XXXX-XXXX-ADMIN',
          verificationStatus: 'Verified',
          active: true,
          mustChangePassword: true,
          permissions: [
            'all_modules',
            'user_management',
            'senior_management',
            'family_management',
            'caretaker_approval',
            'driver_approval',
            'activity_management',
            'group_oversight',
            'transport_dispatch',
            'bookings_payments',
            'sos_management',
            'audit_logs',
            'analytics',
          ],
        });

        await AuditLog.create({
          userId: created._id,
          userName: created.name,
          userRole: 'admin',
          action: 'ADMIN_BOOTSTRAPPED',
          resource: 'User',
          resourceId: created._id.toString(),
          details: {
            name: created.name,
            email: created.email,
            initialSetup: true,
            mustChangePassword: true,
          },
          status: 'SUCCESS',
        });

        createdAdmins.push({
          name: created.name,
          email: created.email,
          phone: created.phone,
          status: 'Created (mustChangePassword: true)',
        });
      }
    }

    console.log('\n[ADMIN BOOTSTRAP REPORT]');
    if (createdAdmins.length > 0) {
      console.log('New Administrators Provisioned:');
      createdAdmins.forEach((a) => {
        console.log(`  + ${a.name.padEnd(20)} | ${a.email.padEnd(34)} | ${a.phone}`);
      });
    }

    if (existingAdmins.length > 0) {
      console.log('Existing Administrators Preserved (Passwords unchanged):');
      existingAdmins.forEach((a) => {
        console.log(`  = ${a.name.padEnd(20)} | ${a.email.padEnd(34)} | ${a.status}`);
      });
    }

    console.log('\n✓ All 5 Administrator accounts are active and verified.');
    console.log('----------------------------------------------------');
    return { success: true, createdCount: createdAdmins.length, existingCount: existingAdmins.length };
  } catch (error) {
    console.error('Production admin bootstrap failed:', error);
    throw error;
  }
};

// Execute directly if run as a script
if (process.argv[1]?.endsWith('bootstrapProduction.js')) {
  bootstrapProductionAdmins()
    .then(async () => {
      await closeDB();
      process.exit(0);
    })
    .catch(async (err) => {
      console.error(err);
      await closeDB();
      process.exit(1);
    });
}
