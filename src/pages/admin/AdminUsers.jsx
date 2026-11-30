import React, { useState, useMemo } from 'react';
import { Search, Eye, Power } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { StatusBadge, Modal } from '../../components/common/UI';

export function AdminUsers({ fixedRole = 'All', title = 'User Management' }) {
  const { users, seniors, caretakers, drivers, toggleUserActive } = useApp();
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState(fixedRole);
  const [selectedUser, setSelectedUser] = useState(null);

  React.useEffect(() => {
    setRoleFilter(fixedRole);
  }, [fixedRole]);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const matchRole = roleFilter === 'All' || u.role === roleFilter;
      const matchQuery =
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.phone.includes(search);
      return matchRole && matchQuery;
    });
  }, [users, roleFilter, search]);

  const getExtraDetails = (user) => {
    if (!user) return null;
    if (user.role === 'senior') return seniors.find((s) => s.userId === user.id || s.id === user.linkedSeniorId);
    if (user.role === 'caretaker') return caretakers.find((c) => c.userId === user.id || c.id === user.caretakerId);
    if (user.role === 'driver') return drivers.find((d) => d.userId === user.id || d.id === user.driverId);
    return null;
  };

  const extra = getExtraDetails(selectedUser);

  return (
    <div className="space-y-6">
      <div className="ec-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-heading font-bold text-2xl text-ink">{title}</h2>
          <p className="text-sm text-ink-muted">
            Search users, inspect verification references, and activate or deactivate accounts.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-light absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email, phone..."
              className="ec-input pl-10 py-2 text-sm w-64"
            />
          </div>

          {fixedRole === 'All' && (
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="ec-input py-2 text-sm w-auto"
            >
              <option value="All">All Roles</option>
              <option value="senior">Senior Citizen</option>
              <option value="family">Family Member</option>
              <option value="caretaker">Caretaker</option>
              <option value="driver">Driver</option>
              <option value="admin">Admin</option>
            </select>
          )}
        </div>
      </div>

      <div className="ec-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#F7F9F6] text-ink-muted text-xs uppercase border-b border-[#E3EBE6]">
              <tr>
                <th className="py-3.5 px-4">User</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Phone / Area</th>
                <th className="py-3.5 px-4">Masked ID</th>
                <th className="py-3.5 px-4">Verification</th>
                <th className="py-3.5 px-4">Account</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F1]">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-[#FAFDFB]">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-ink">{u.name}</p>
                    <p className="text-xs text-ink-muted">{u.email}</p>
                  </td>
                  <td className="py-3.5 px-4 capitalize font-semibold text-primary">{u.role}</td>
                  <td className="py-3.5 px-4">
                    <p>{u.phone}</p>
                    <p className="text-xs text-ink-muted">{u.neighborhood}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">{u.maskedIdRef}</td>
                  <td className="py-3.5 px-4"><StatusBadge status={u.verificationStatus} /></td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        u.active ? 'bg-primary-50 text-primary' : 'bg-danger-light text-danger'
                      }`}
                    >
                      {u.active ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => setSelectedUser(u)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#CBD8D1] text-xs font-semibold hover:bg-primary-50"
                    >
                      <Eye className="w-3.5 h-3.5" /> Details
                    </button>
                    {u.role !== 'admin' && (
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                          u.active
                            ? 'bg-danger-light text-danger hover:bg-danger hover:text-white'
                            : 'bg-primary-50 text-primary hover:bg-primary hover:text-white'
                        }`}
                      >
                        <Power className="w-3.5 h-3.5" /> {u.active ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={Boolean(selectedUser)} onClose={() => setSelectedUser(null)} title="User Account Details">
        {selectedUser && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-[#F7F9F6] p-4 rounded-2xl">
              <div><strong>Name:</strong> {selectedUser.name}</div>
              <div><strong>Role:</strong> <span className="capitalize">{selectedUser.role}</span></div>
              <div><strong>Email:</strong> {selectedUser.email}</div>
              <div><strong>Mobile:</strong> {selectedUser.phone}</div>
              <div><strong>Neighborhood:</strong> {selectedUser.neighborhood}</div>
              <div><strong>Masked ID:</strong> {selectedUser.maskedIdRef}</div>
            </div>
            {extra && (
              <div className="rounded-2xl border border-[#E3EBE6] p-4 space-y-1.5">
                <p className="font-bold text-primary">Role Profile Metadata</p>
                {extra.mobilityLevel && <p><strong>Mobility:</strong> {extra.mobilityLevel}</p>}
                {extra.medicalConditions && <p><strong>Health Notes:</strong> {extra.medicalConditions}</p>}
                {extra.qualifications && <p><strong>Qualifications:</strong> {extra.qualifications}</p>}
                {extra.licenceNumber && <p><strong>Licence:</strong> {extra.licenceNumber} ({extra.vehicleModel})</p>}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
