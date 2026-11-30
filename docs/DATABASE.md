# ElderConnect – Database Architecture & Data Dictionary

Database: **MongoDB** with **Mongoose ODM**
Primary Database Name: `elderconnect`

---

## 1. Entity Relationships

```
              ┌───────────────────────────────┐
              │             User              │
              │  (email, phone, role, auth)   │
              └───────────────┬───────────────┘
                              │ 1:1
              ┌───────────────┴───────────────┐
              ▼                               ▼
       ┌───────────────┐              ┌────────────────┐
       │ SeniorProfile │              │CaretakerProfile│
       └───────┬───────┘              └───────┬────────┘
               │ 1:N                          │ 1:N
               ▼                              ▼
       ┌───────────────┐              ┌────────────────┐
       │    Booking    │              │  Outing Group  │
       └───────┬───────┘              └───────┬────────┘
               │ 1:1                          │ 1:1
               ▼                              ▼
       ┌───────────────┐              ┌────────────────┐
       │    Payment    │              │ TransportTrip  │
       └───────────────┘              └────────────────┘
```

---

## 2. Core Collections

### 1. `users`
Stores system accounts across all roles: `senior`, `family`, `caretaker`, `driver`, `admin`.
- `email`: String, unique, lowercase, trimmed
- `phone`: String, indexed
- `password`: String (bcrypt hash, salt 10, hidden from default queries)
- `role`: Enum: `['senior', 'family', 'caretaker', 'driver', 'admin']`
- `mustChangePassword`: Boolean (enforced on initial admin login)
- `active`: Boolean

### 2. `seniorprofiles`
Detailed health, mobility, emergency, and dietary profiles for seniors.
- `userId`: ObjectId (Ref: `User`)
- `mobilityLevel`: Enum: `['Independent', 'Assisted Walking', 'Wheelchair Friendly']`
- `emergencyContactName`, `emergencyContactPhone`
- `medicalConditions`: Array of strings
- `allergies`: String
- `doctorName`, `doctorPhone`

### 3. `caretakerprofiles`
Verified credentials, certifications, and assigned senior counts for caretakers.
- `userId`: ObjectId (Ref: `User`)
- `staffId`: String (e.g. `CT-01`)
- `certification`: String
- `verificationStatus`: Enum: `['Pending', 'Approved', 'Rejected']`

### 4. `driverprofiles`
Vehicle specifications, ramp availability, and licensing.
- `userId`: ObjectId (Ref: `User`)
- `vehicleType`, `vehiclePlate`, `capacity`, `wheelchairAccessible`

### 5. `activities`
Curated group outing listings.
- `title`, `category`, `description`, `venue`, `date`, `time`, `price`, `totalSeats`, `bookedSeats`, `status`

### 6. `groups`
Coordinated senior groups formed based on neighborhood proximity and interest matching.
- `activityId`: ObjectId (Ref: `Activity`)
- `assignedCaretakerId`: ObjectId (Ref: `User`)
- `members`: Array of member subdocuments

### 7. `transporttrips`
Door-to-door multi-stop pickup and return routes.
- `driverId`: ObjectId (Ref: `DriverProfile`)
- `groupId`: ObjectId (Ref: `Group`)
- `stops`: Array of sequential pickup stops with check-in status

### 8. `medicationschedules` & `medicationlogs`
Daily medication reminders and intake logs.

### 9. `sosalerts`
Emergency incident tracking and audit logs.

### 10. `auditlogs`
Security and administrative actions with acting admin's name and user ID.

---

## 3. Database Initialization Commands

```bash
# Provision the 5 Project Team Administrators (idempotent, never overwrites existing passwords):
npm run bootstrap:production --prefix backend

# Seed the 50 Seniors, 10 Caretakers, 5 Drivers, 13 Activities & 10 Trips:
npm run seed:operational --prefix backend
```
