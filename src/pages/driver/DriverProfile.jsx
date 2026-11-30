import React from 'react';
import { ShieldCheck, Car, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge } from '../../components/common/UI';

export function DriverProfile() {
  const { currentUser, currentProfile, drivers } = useApp();
  const driver =
    currentProfile ||
    drivers.find((d) => d.userId === currentUser?.id || d._id === currentUser?.id || d.id === currentUser?.id) || {
      name: currentUser?.name || 'Driver',
      verificationStatus: currentUser?.verificationStatus || 'Pending',
      experienceYears: 0,
      rating: 5.0,
      licenceNumber: 'Pending Verification',
      licenceExpiry: 'N/A',
      vehicleModel: 'Accessible Transit Vehicle',
      vehicleNumber: 'Pending Verification',
      seatCapacity: 4,
      wheelchairRamp: true,
    };

  const initials = (driver.name || 'D')
    .split(' ')
    .filter(Boolean)
    .map((x) => x[0])
    .join('') || 'D';

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="ec-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary text-white font-bold text-2xl flex items-center justify-center">
            {initials}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-heading font-bold text-2xl text-ink">{driver.name}</h2>
              <StatusBadge status={driver.verificationStatus} />
            </div>
            <p className="text-sm text-ink-muted flex items-center gap-2 mt-0.5">
              <span>{driver.experienceYears} yrs experience</span> •
              <span className="inline-flex items-center gap-1 font-bold text-primary">
                <Star className="w-4 h-4 fill-accent text-accent" /> {driver.rating}
              </span>
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary-50 text-primary text-sm font-bold">
          <ShieldCheck className="w-5 h-5" /> NGO Transport Verified
        </div>
      </div>

      <div className="ec-card p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
        <div>
          <p className="text-xs uppercase font-bold text-ink-muted">Driving Licence Number</p>
          <p className="font-bold text-ink mt-1">{driver.licenceNumber}</p>
        </div>
        <div>
          <p className="text-xs uppercase font-bold text-ink-muted">Licence Valid Until</p>
          <p className="font-bold text-ink mt-1">{driver.licenceExpiry}</p>
        </div>
        <div>
          <p className="text-xs uppercase font-bold text-ink-muted">Assigned Vehicle</p>
          <p className="font-bold text-ink mt-1 flex items-center gap-1.5">
            <Car className="w-4 h-4 text-primary" /> {driver.vehicleModel}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase font-bold text-ink-muted">Vehicle Registration</p>
          <p className="font-bold text-ink mt-1">{driver.vehicleNumber}</p>
        </div>
        <div>
          <p className="text-xs uppercase font-bold text-ink-muted">Seat Capacity</p>
          <p className="font-bold text-ink mt-1">{driver.seatCapacity} passengers</p>
        </div>
        <div>
          <p className="text-xs uppercase font-bold text-ink-muted">Wheelchair Ramp Equipped</p>
          <p className="font-bold text-primary mt-1">{driver.wheelchairRamp ? 'Yes — Accessible Van' : 'Standard Comfort'}</p>
        </div>
      </div>
    </div>
  );
}
