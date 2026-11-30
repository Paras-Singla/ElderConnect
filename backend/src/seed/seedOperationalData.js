import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB, closeDB } from '../config/db.js';
import { bootstrapProductionAdmins } from './bootstrapProduction.js';
import {
  User,
  SeniorProfile,
  CaretakerProfile,
  DriverProfile,
  Activity,
  Group,
  GroupMember,
  Booking,
  Payment,
  TransportTrip,
  MedicationSchedule,
  MedicationLog,
  AuditLog,
} from '../models/index.js';

import {
  LOCALITIES,
  SENIOR_FIRST_NAMES,
  LAST_NAMES,
  HOBBIES,
  MEDICAL_CONDITIONS,
  COMMON_MEDICINES,
  SEEDED_ACTIVITIES,
} from './seedData.js';

/**
 * 10 Caretakers Dataset (Staff CT-01 to CT-10)
 */
export const OPERATIONAL_CARETAKERS = [
  { name: 'Simranjit Kaur', staffId: 'CT-01', exp: 6, badge: 'RN Specialist', rating: 4.9, cert: 'Certified Geriatric Nurse, BLS & CPR' },
  { name: 'Harpreet Singh', staffId: 'CT-02', exp: 5, badge: 'Senior Mobility Pro', rating: 4.8, cert: 'Elder Mobility Aid & First-Aid Certified' },
  { name: 'Pooja Rani', staffId: 'CT-03', exp: 4, badge: 'Certified Aide', rating: 4.8, cert: 'Red Cross First-Aid, Dementia Support' },
  { name: 'Gurinder Sandhu', staffId: 'CT-04', exp: 7, badge: 'Lead Caretaker', rating: 5.0, cert: 'Emergency First Response & Senior Fitness' },
  { name: 'Manpreet Sharma', staffId: 'CT-05', exp: 4, badge: 'Community Aide', rating: 4.7, cert: 'First-Aid & Geriatric Nutrition Guidance' },
  { name: 'Jasleen Vohra', staffId: 'CT-06', exp: 5, badge: 'Care Specialist', rating: 4.9, cert: 'Geriatric Nursing Diploma, St. John Ambulance' },
  { name: 'Amritpal Gill', staffId: 'CT-07', exp: 6, badge: 'Senior Physio Aide', rating: 4.8, cert: 'Physical Therapy Assistant & BLS' },
  { name: 'Kiran Bala', staffId: 'CT-08', exp: 4, badge: 'Senior Companion', rating: 4.7, cert: 'Elder Care Nursing Assistant Certification' },
  { name: 'Tarun Walia', staffId: 'CT-09', exp: 5, badge: 'Emergency Aide', rating: 4.8, cert: 'Certified Paramedic & Senior Companion' },
  { name: 'Navneet Sodhi', staffId: 'CT-10', exp: 4, badge: 'Palliative Aide', rating: 4.9, cert: 'Palliative Senior Care & First Aid' },
];

/**
 * 5 Drivers Dataset (Staff DR-01 to DR-05)
 */
export const OPERATIONAL_DRIVERS = [
  { name: 'Satnam Singh', code: 'DR-01', vehicle: 'Toyota Innova Crysta (Accessible)', number: 'PB 11 AX 4088', capacity: 6, ramp: true, rating: 4.9 },
  { name: 'Kuldeep Kumar', code: 'DR-02', vehicle: 'Force Traveller 12-Seater (Senior Modified)', number: 'PB 11 BT 8219', capacity: 12, ramp: true, rating: 4.8 },
  { name: 'Gurmeet Dhaliwal', code: 'DR-03', vehicle: 'Maruti Ertiga XL (Low Step Entrance)', number: 'PB 11 CZ 6542', capacity: 6, ramp: false, rating: 4.8 },
  { name: 'Joginder Pal', code: 'DR-04', vehicle: 'Tata Winger Senior Transit (Wheelchair Lift)', number: 'PB 11 DY 1190', capacity: 9, ramp: true, rating: 4.9 },
  { name: 'Harnek Singh', code: 'DR-05', vehicle: 'Hyundai Alcazar Comfort Class', number: 'PB 11 EZ 3321', capacity: 6, ramp: false, rating: 4.7 },
];

/**
 * Seeds complete operational demo dataset
 */
export const seedOperationalData = async () => {
  try {
    console.log('====================================================');
    console.log('  ELDERCONNECT: INITIALIZING OPERATIONAL DATA');
    console.log('====================================================');
    await connectDB();

    // 1. Ensure the 5 Project Administrators exist
    await bootstrapProductionAdmins();

    // Default password hash for synthetic operational demo accounts
    const defaultPasswordHash = await bcrypt.hash('ElderConnect@2026', 10);

    // Clean operational collections to ensure zero duplicate state while keeping admins safe
    console.log('\nRefreshing operational collections (Preserving Admin Accounts)...');
    await Promise.all([
      User.deleteMany({ role: { $ne: 'admin' } }),
      SeniorProfile.deleteMany({}),
      CaretakerProfile.deleteMany({}),
      DriverProfile.deleteMany({}),
      Activity.deleteMany({}),
      Group.deleteMany({}),
      GroupMember.deleteMany({}),
      Booking.deleteMany({}),
      Payment.deleteMany({}),
      TransportTrip.deleteMany({}),
      MedicationSchedule.deleteMany({}),
      MedicationLog.deleteMany({}),
    ]);
    console.log('✓ Operational collections cleared for fresh population.');

    // ====================================================
    // 2. SEED EXACTLY 13 PUBLISHED ACTIVITIES
    // ====================================================
    console.log('\nSeeding 13 Published Outing Activities...');
    const activities = await Activity.insertMany(SEEDED_ACTIVITIES);
    console.log(`✓ Seeded ${activities.length} Published Activities across all categories.`);

    // ====================================================
    // 3. SEED 10 CARETAKERS
    // ====================================================
    console.log('\nSeeding 10 Verified Caretaker Accounts...');
    const caretakerProfiles = [];
    for (let i = 0; i < OPERATIONAL_CARETAKERS.length; i++) {
      const c = OPERATIONAL_CARETAKERS[i];
      const email = `caretaker${i + 1}@elderconnect.in`;
      const phone = `+91 98140 300${(i + 1).toString().padStart(2, '0')}`;
      const neighborhood = LOCALITIES[i % LOCALITIES.length];

      const user = await User.create({
        name: c.name,
        email,
        phone,
        password: defaultPasswordHash,
        role: 'caretaker',
        neighborhood,
        avatarInitials: c.name.split(' ').map((n) => n[0]).join('').slice(0, 2),
        verificationStatus: 'Approved',
        active: true,
      });

      const profile = await CaretakerProfile.create({
        userId: user._id,
        name: c.name,
        staffId: c.staffId,
        phone,
        email,
        neighborhood,
        experienceYears: c.exp,
        qualifications: c.cert,
        languages: ['English', 'Hindi', 'Punjabi'],
        firstAidCert: 'BLS & First-Aid Certified',
        elderCareTraining: 'Certified Senior Mobility & Companion Specialist',
        verificationStatus: 'Approved',
        badges: [c.badge, 'Police Background Verified', 'First-Aid Certified'],
        rating: c.rating,
        completedTrips: 20 + i * 4,
        assignedLocality: neighborhood,
        availability: 'Available',
      });
      caretakerProfiles.push(profile);
    }
    console.log(`✓ Seeded ${caretakerProfiles.length} Caretakers (CT-01 to CT-10).`);

    // ====================================================
    // 4. SEED 5 DRIVERS
    // ====================================================
    console.log('\nSeeding 5 Verified Driver Accounts...');
    const driverProfiles = [];
    for (let i = 0; i < OPERATIONAL_DRIVERS.length; i++) {
      const d = OPERATIONAL_DRIVERS[i];
      const email = `driver${i + 1}@elderconnect.in`;
      const phone = `+91 98140 400${(i + 1).toString().padStart(2, '0')}`;
      const neighborhood = LOCALITIES[(i + 3) % LOCALITIES.length];

      const user = await User.create({
        name: d.name,
        email,
        phone,
        password: defaultPasswordHash,
        role: 'driver',
        neighborhood,
        avatarInitials: d.name.split(' ').map((n) => n[0]).join('').slice(0, 2),
        verificationStatus: 'Verified',
        active: true,
      });

      const profile = await DriverProfile.create({
        userId: user._id,
        name: d.name,
        phone,
        email,
        experienceYears: 6 + i,
        licenceNumber: `DL-PB-2016-${8000 + i}`,
        licenceExpiry: '2030-12-31',
        vehicleType: d.vehicle,
        vehicleModel: d.vehicle,
        vehicleNumber: d.number,
        seatCapacity: d.capacity,
        wheelchairRamp: d.ramp,
        assignedLocality: neighborhood,
        verificationStatus: 'Verified',
        rating: d.rating,
        availability: 'Available',
      });
      driverProfiles.push(profile);
    }
    console.log(`✓ Seeded ${driverProfiles.length} Drivers (DR-01 to DR-05).`);

    // ====================================================
    // 5. SEED EXACTLY 50 SENIOR CITIZENS
    // ====================================================
    console.log('\nSeeding 50 Synthetic Senior Citizens...');
    const seniorUsers = [];
    const seniorProfiles = [];
    const mobilityTypes = ['Independent', 'Walking Stick', 'Wheelchair Friendly'];

    for (let i = 0; i < 50; i++) {
      const fnObj = SENIOR_FIRST_NAMES[i % SENIOR_FIRST_NAMES.length];
      const ln = LAST_NAMES[(i * 3) % LAST_NAMES.length];
      const fullName = `${fnObj.name} ${ln}`;
      const email = `senior${i + 1}@elderconnect.in`;
      const phone = `+91 98140 200${(i + 1).toString().padStart(2, '0')}`;
      const age = 62 + (i % 24); // 62 to 85
      const locality = LOCALITIES[i % LOCALITIES.length];
      const address = `#${100 + i * 4}, Sector Road, ${locality}, Patiala`;
      const mobility = mobilityTypes[i % mobilityTypes.length];
      const conditions = MEDICAL_CONDITIONS[i % MEDICAL_CONDITIONS.length].join(', ');
      const interests = [
        HOBBIES[(i * 2) % HOBBIES.length],
        HOBBIES[(i * 3 + 1) % HOBBIES.length],
      ];

      const user = await User.create({
        name: fullName,
        email,
        phone,
        password: defaultPasswordHash,
        role: 'senior',
        neighborhood: locality,
        avatarInitials: `${fnObj.name[0]}${ln[0]}`,
        maskedIdRef: `XXXX-XXXX-${4000 + i}`,
        verificationStatus: 'Verified',
        active: true,
      });
      seniorUsers.push(user);

      const profile = await SeniorProfile.create({
        userId: user._id,
        name: fullName,
        age,
        gender: fnObj.gender === 'female' ? 'Female' : 'Male',
        phone,
        address,
        neighborhood: locality,
        distanceKm: 1.2 + (i % 5) * 0.7,
        bloodGroup: ['O+', 'A+', 'B+', 'AB+'][i % 4],
        mobilityLevel: mobility,
        preferredTiming: i % 2 === 0 ? 'Morning (7:00 AM - 11:00 AM)' : 'Evening (4:00 PM - 7:00 PM)',
        interests,
        medicalConditions: conditions,
        allergies: i % 6 === 0 ? 'Penicillin allergy' : 'None reported',
        doctorName: 'Dr. Arvind Malhotra',
        doctorPhone: '+91 98140 11223',
        emergencyContactName: `${fnObj.name}'s Family Guardian`,
        emergencyContactPhone: `+91 97790 ${(10000 + i * 15).toString()}`,
        verificationStatus: 'Verified',
        maskedIdRef: `XXXX-XXXX-${4000 + i}`,
        consent: {
          familyConsentRecorded: true,
          shareMedicalWithCaretaker: true,
          shareMedStatusWithFamily: true,
          shareLocationDuringTrip: true,
          familyCanBook: true,
        },
      });
      seniorProfiles.push(profile);

      // Seed 1-2 realistic medication schedules per senior
      const med = COMMON_MEDICINES[i % COMMON_MEDICINES.length];
      await MedicationSchedule.create({
        seniorId: profile._id,
        seniorName: profile.name,
        medicineName: med.name,
        dosage: med.dosage,
        time: med.time,
        frequency: med.frequency,
        notes: 'Take after meals with warm water',
        active: true,
      });
    }
    console.log(`✓ Seeded 50 Senior Citizens with full profiles and medication schedules.`);

    // ====================================================
    // 6. DISTRIBUTE SENIORS AMONG 10 CARETAKERS & 10 GROUPS
    // ====================================================
    console.log('\nDistributing 50 Seniors across 10 Caretakers (5 Seniors per Caretaker)...');
    const groups = [];

    for (let cIdx = 0; cIdx < 10; cIdx++) {
      const caretaker = caretakerProfiles[cIdx];
      const activity = activities[cIdx]; // Matched with distinct activities
      const driver = driverProfiles[Math.floor(cIdx / 2)]; // 2 trips/groups per driver!

      // Assign exactly 5 seniors to this caretaker
      const assignedSeniors = seniorProfiles.slice(cIdx * 5, (cIdx + 1) * 5);

      const group = await Group.create({
        name: `${activity.category} - Circle ${cIdx + 1}`,
        activityId: activity._id,
        activityTitle: activity.title,
        type: cIdx % 3 === 0 ? 'Private' : 'Public',
        preferredSize: 5,
        status: 'Confirmed',
        caretakerId: caretaker._id,
        driverId: driver._id,
        matchingCriteria: {
          distanceRange: '2–4 km',
          commonInterests: [activity.category],
          mobilityCompatibility: activity.mobilityRequirement,
          preferredTiming: activity.time,
          matchScore: 92 + (cIdx % 7),
        },
      });
      groups.push(group);

      // Add each assigned senior as GroupMember
      for (const senior of assignedSeniors) {
        await GroupMember.create({
          groupId: group._id,
          seniorId: senior._id,
          userId: senior.userId,
          name: senior.name,
          neighborhood: senior.neighborhood,
          mobility: senior.mobilityLevel,
          paid: true,
          isGuest: false,
        });

        // Create booking & payment for this outing
        const bookingCode = `BK-2026-${group._id.toString().slice(-4)}-${senior._id.toString().slice(-3)}`;
        const booking = await Booking.create({
          bookingCode,
          receiptId: `REC-${bookingCode}`,
          seniorId: senior._id,
          seniorName: senior.name,
          userId: senior.userId,
          bookedByRole: 'senior',
          activityId: activity._id,
          activityTitle: activity.title,
          groupId: group._id,
          groupName: group.name,
          date: activity.date,
          time: activity.time,
          venue: activity.venue,
          seatsBooked: 1,
          amount: activity.price || 150,
          paymentMode: 'UPI',
          paymentStatus: 'Paid',
          bookingStatus: 'Confirmed',
        });

        await Payment.create({
          paymentCode: `PAY-${bookingCode}`,
          bookingId: booking._id,
          bookingCode: booking.bookingCode,
          userId: senior.userId,
          userName: senior.name,
          activityTitle: activity.title,
          amount: activity.price || 150,
          mode: 'UPI',
          status: 'Paid',
          gatewayTransactionId: `TXN-UPI-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`,
        });
      }
    }
    console.log(`✓ Seeded 10 Groups & distributed 50 seniors across 10 caretakers.`);

    // ====================================================
    // 7. SEED EXACTLY 10 TRANSPORT TRIPS
    // ====================================================
    console.log('\nSeeding 10 Transport Trips (Distributed 2 per Driver, assigned to Caretakers)...');
    const trips = [];
    const tripStatuses = [
      'Completed',
      'Completed',
      'Arrived at Destination',
      'Passengers Picked Up',
      'On the Way',
      'Accepted',
      'Accepted',
      'Accepted',
      'Assigned',
      'Assigned',
    ];

    for (let t = 0; t < 10; t++) {
      const group = groups[t];
      const activity = activities[t];
      const caretaker = caretakerProfiles[t];
      const driver = driverProfiles[Math.floor(t / 2)]; // 2 trips per driver!
      const assignedSeniors = seniorProfiles.slice(t * 5, (t + 1) * 5);

      const stops = assignedSeniors.map((senior, idx) => {
        const isDone = t < 2;
        return {
          order: idx + 1,
          seniorId: senior._id,
          seniorName: senior.name,
          address: senior.address,
          eta: `07:${(20 + idx * 12).toString().padStart(2, '0')} AM`,
          assistanceNote: `${senior.mobilityLevel} - Assistance provided`,
          checkInStatus: isDone ? 'Dropped Off' : (t === 2 ? 'At Venue' : (t === 3 && idx < 3 ? 'Picked Up' : 'Waiting')),
          pickedUpAt: isDone || (t <= 3 && idx < 3) ? `07:${(25 + idx * 12).toString().padStart(2, '0')} AM` : null,
          arrivedVenueAt: isDone || t === 2 ? '08:45 AM' : null,
          droppedOffAt: isDone ? '11:30 AM' : null,
        };
      });

      const trip = await TransportTrip.create({
        groupId: group._id,
        groupName: group.name,
        activityId: activity._id,
        activityTitle: activity.title,
        date: activity.date,
        pickupWindow: '07:30 AM - 08:30 AM',
        destination: activity.venue,
        caretakerId: caretaker._id,
        caretakerName: caretaker.name,
        driverId: driver._id,
        driverName: driver.name,
        vehicle: `${driver.vehicleModel} (${driver.vehicleNumber})`,
        driverAcceptance: 'Accepted',
        tripStatus: tripStatuses[t],
        stops,
      });
      trips.push(trip);
    }
    console.log(`✓ Seeded ${trips.length} Transport Trips referencing real ObjectIds.`);

    // ====================================================
    // 8. FINAL OPERATIONAL SUMMARY
    // ====================================================
    console.log('\n====================================================');
    console.log('  OPERATIONAL DATA SEEDING COMPLETE');
    console.log('====================================================');
    console.log(`  Administrators:   5 (Paras, Gurjeevan, Aditya, Kavya, Avreet)`);
    console.log(`  Senior Citizens:  50 (Distinct profiles, 5 per Caretaker)`);
    console.log(`  Caretakers:       10 (CT-01 to CT-10, verified staff)`);
    console.log(`  Drivers:          5 (DR-01 to DR-05, 2 trips each)`);
    console.log(`  Activities:       13 (All required published categories)`);
    console.log(`  Outing Groups:    10 (Referencing real Caretakers & Seniors)`);
    console.log(`  Transport Trips:  10 (Multi-stop sequential pickup routes)`);
    console.log('====================================================\n');

    return {
      success: true,
      seniorCount: 50,
      caretakerCount: 10,
      driverCount: 5,
      activityCount: 13,
      tripCount: 10,
    };
  } catch (error) {
    console.error('Operational data seeding failed:', error);
    throw error;
  }
};

// Execute directly if run as a script
if (process.argv[1]?.endsWith('seedOperationalData.js')) {
  seedOperationalData()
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
