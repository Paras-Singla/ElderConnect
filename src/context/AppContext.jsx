import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  DEMO_USERS,
  INITIAL_SENIORS,
  INITIAL_CARETAKERS,
  INITIAL_DRIVERS,
  INITIAL_ACTIVITIES,
  INITIAL_GROUPS,
  INITIAL_BOOKINGS,
  INITIAL_PAYMENTS,
  INITIAL_TRIPS,
  INITIAL_MEDICATIONS,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_SOS_ALERTS,
  INITIAL_SETTINGS,
} from '../data/mockData';
import { loadState, saveState, clearAllElderConnectStorage } from '../services/storageService';
import { formatTimeNow, maskIdNumber } from '../utils/formatters';
import { authService } from '../services/authService';
import { activityService } from '../services/activityService';
import { groupService } from '../services/groupService';
import { bookingService } from '../services/bookingService';
import { paymentService } from '../services/paymentService';
import { transportService } from '../services/transportService';
import { medicationService } from '../services/medicationService';
import { seniorService } from '../services/seniorService';
import { sosService } from '../services/sosService';
import { initSocketClient, getSocket } from '../services/socketService';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [users, setUsers] = useState(() => loadState('users', []));
  const [currentUser, setCurrentUser] = useState(() => loadState('currentUser', null));
  const [currentProfile, setCurrentProfile] = useState(() => loadState('currentProfile', null));
  const [seniors, setSeniors] = useState(() => loadState('seniors', INITIAL_SENIORS));
  const [caretakers, setCaretakers] = useState(() => loadState('caretakers', INITIAL_CARETAKERS));
  const [drivers, setDrivers] = useState(() => loadState('drivers', INITIAL_DRIVERS));
  const [activities, setActivities] = useState(() => loadState('activities', INITIAL_ACTIVITIES));
  const [groups, setGroups] = useState(() => loadState('groups', INITIAL_GROUPS));
  const [bookings, setBookings] = useState(() => loadState('bookings', INITIAL_BOOKINGS));
  const [payments, setPayments] = useState(() => loadState('payments', INITIAL_PAYMENTS));
  const [trips, setTrips] = useState(() => loadState('trips', INITIAL_TRIPS));
  const [medications, setMedications] = useState(() => loadState('medications', INITIAL_MEDICATIONS));
  const [messages, setMessages] = useState(() => loadState('messages', INITIAL_MESSAGES));
  const [notifications, setNotifications] = useState(() => loadState('notifications', INITIAL_NOTIFICATIONS));
  const [sosAlerts, setSosAlerts] = useState(() => loadState('sosAlerts', INITIAL_SOS_ALERTS));
  const [settings, setSettings] = useState(() => loadState('settings', INITIAL_SETTINGS));
  const [accessibility, setAccessibility] = useState(() =>
    loadState('accessibility', { largeText: false, highContrast: false })
  );
  const [toasts, setToasts] = useState([]);

  // Toast notifications & UI helpers (declared early to prevent TDZ ReferenceErrors in hooks)
  const showToast = useCallback((message, type = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotification = useCallback((notif) => {
    const item = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      time: formatTimeNow(),
      read: false,
      ...notif,
    };
    setNotifications((prev) => [item, ...prev]);
  }, []);

  const toggleLargeText = () => {
    setAccessibility((prev) => {
      const next = { ...prev, largeText: !prev.largeText };
      showToast(next.largeText ? 'Large text mode enabled' : 'Standard text size restored', 'info');
      return next;
    });
  };

  const toggleHighContrast = () => {
    setAccessibility((prev) => {
      const next = { ...prev, highContrast: !prev.highContrast };
      showToast(next.highContrast ? 'High contrast mode enabled' : 'Standard contrast restored', 'info');
      return next;
    });
  };

  // Persist slices to localStorage
  useEffect(() => saveState('users', users), [users]);
  useEffect(() => saveState('currentUser', currentUser), [currentUser]);
  useEffect(() => saveState('currentProfile', currentProfile), [currentProfile]);
  useEffect(() => saveState('seniors', seniors), [seniors]);
  useEffect(() => saveState('caretakers', caretakers), [caretakers]);
  useEffect(() => saveState('drivers', drivers), [drivers]);
  useEffect(() => saveState('activities', activities), [activities]);
  useEffect(() => saveState('groups', groups), [groups]);
  useEffect(() => saveState('bookings', bookings), [bookings]);
  useEffect(() => saveState('payments', payments), [payments]);
  useEffect(() => saveState('trips', trips), [trips]);
  useEffect(() => saveState('medications', medications), [medications]);
  useEffect(() => saveState('messages', messages), [messages]);
  useEffect(() => saveState('notifications', notifications), [notifications]);
  useEffect(() => saveState('sosAlerts', sosAlerts), [sosAlerts]);
  useEffect(() => saveState('settings', settings), [settings]);
  useEffect(() => saveState('accessibility', accessibility), [accessibility]);

  // Apply accessibility classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (accessibility.largeText) {
      root.classList.add('large-text-mode');
    } else {
      root.classList.remove('large-text-mode');
    }
    if (accessibility.highContrast) {
      root.classList.add('high-contrast-mode');
    } else {
      root.classList.remove('high-contrast-mode');
    }
  }, [accessibility]);

  // Load live database state from MongoDB REST endpoints on mount
  useEffect(() => {
    let isMounted = true;

    const loadLiveBackendData = async () => {
      // 1. If JWT token exists in localStorage, sync current user & role profile
      const token = localStorage.getItem('elderconnect_token');
      if (token) {
        try {
          const meRes = await authService.getMe();
          if (meRes && meRes.success && isMounted) {
            const u = meRes.user || meRes.data?.user;
            const p = meRes.profile || meRes.data?.profile;
            if (u) {
              const userObj = {
                id: u._id || u.id,
                role: u.role,
                name: u.name,
                email: u.email,
                phone: u.mobile || u.phone,
                avatarInitials: (u.name || 'EC')
                  .split(' ')
                  .map((s) => s[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase(),
                neighborhood: u.neighborhood || 'Model Town',
                city: 'Patiala',
                verificationStatus: u.verificationStatus || p?.verificationStatus || 'Verified',
                active: u.status === 'Active' || u.active !== false,
                mustChangePassword: Boolean(u.mustChangePassword),
                joinedAt: u.createdAt || new Date().toISOString().slice(0, 10),
              };
              setCurrentUser(userObj);
              setCurrentProfile(p || null);
            }
          }
        } catch (err) {
          // Token expired or invalid
          localStorage.removeItem('elderconnect_token');
          localStorage.removeItem('elderconnect_refresh_token');
          if (isMounted) {
            setCurrentUser(null);
            setCurrentProfile(null);
          }
        }
      }

      // 2. Fetch live published activities from MongoDB
      try {
        const actRes = await activityService.getActivities();
        if (actRes && actRes.success && Array.isArray(actRes.data) && actRes.data.length > 0 && isMounted) {
          const mapped = actRes.data.map((a) => ({
            id: a._id || a.id,
            title: a.title,
            category: a.category,
            date: a.date,
            time: a.time,
            venue: a.venue,
            city: a.city || 'Patiala',
            neighborhood: a.neighborhood || 'Baradari Gardens',
            price: a.price,
            advanceAmount: a.advanceAmount || Math.round(a.price * 0.4),
            totalSeats: a.totalSeats,
            bookedSeats: a.bookedSeats || 0,
            mobilityRequirement: a.mobilityRequirement,
            caretakerSupervision: a.caretakerSupervision !== false,
            medicalNotesPolicy: a.medicalNotesPolicy || 'Pre-trip medical review by certified caretaker',
            image: a.image,
            description: a.description,
            status: a.status || 'Published',
            highlights: a.highlights || [],
          }));
          setActivities(mapped);
        }
      } catch (err) {
        // Fallback to local storage state
      }

      // 3. Fetch live outing groups
      try {
        const grpRes = await groupService.getGroups();
        if (grpRes && grpRes.success && Array.isArray(grpRes.data) && grpRes.data.length > 0 && isMounted) {
          const mapped = grpRes.data.map((g) => ({
            id: g._id || g.id,
            name: g.name,
            activityId: g.activityId?._id || g.activityId,
            activityTitle: g.activityTitle,
            type: g.type,
            status: g.status,
            preferredSize: g.preferredSize,
            members: (g.members || []).map((m) => ({
              seniorId: m.seniorId?._id || m.seniorId,
              name: m.name,
              neighborhood: m.neighborhood,
              mobility: m.mobility,
              relation: m.relation,
              isGuest: m.isGuest,
              paid: m.paid,
            })),
            matchingCriteria: g.matchingCriteria || {},
            assignedCaretaker: g.assignedCaretakerId
              ? { id: g.assignedCaretakerId, name: g.assignedCaretakerName || 'Assigned Caretaker' }
              : null,
          }));
          setGroups(mapped);
        }
      } catch (err) {
        // Fallback to local storage state
      }

      // 4. Fetch live active SOS incidents
      try {
        const sosRes = await sosService.getActiveAlerts();
        if (sosRes && sosRes.success && Array.isArray(sosRes.data) && isMounted) {
          const mapped = sosRes.data.map((s) => ({
            id: s._id || s.incidentCode,
            incidentCode: s.incidentCode,
            seniorId: s.seniorId,
            seniorName: s.seniorName,
            age: s.age,
            activityTitle: s.activityTitle,
            groupName: s.groupName,
            caretakerName: s.caretakerName,
            location: s.location,
            triggeredAt: s.triggeredAt,
            reason: s.reason,
            status: s.status,
            emergencyContact: s.emergencyContact,
            doctorDetails: s.doctorDetails,
          }));
          setSosAlerts(mapped);
        }
      } catch (err) {
        // Fallback to local storage state
      }
    };

    loadLiveBackendData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Connect to Socket.IO and sync real-time events
  useEffect(() => {
    let socket = null;
    try {
      socket = initSocketClient();
      if (socket) {
        socket.on('sos_alert', (data) => {
          if (data && data.alert) {
            const inc = data.alert;
            const formatted = {
              id: inc._id || inc.incidentCode,
              seniorId: inc.seniorId,
              seniorName: inc.seniorName,
              age: inc.age,
              activityTitle: inc.activityTitle,
              groupName: inc.groupName,
              caretakerName: inc.caretakerName,
              location: inc.location,
              triggeredAt: inc.triggeredAt,
              status: inc.status,
              reason: inc.medicalAlertNotes || inc.reason || 'Emergency Assistance Requested',
            };
            setSosAlerts((prev) => [formatted, ...prev.filter((a) => a.id !== formatted.id)]);
            showToast(`EMERGENCY SOS: ${inc.seniorName} at ${inc.location}`, 'error');
          }
        });

        socket.on('trip_status_changed', (data) => {
          if (data && data.tripId) {
            setTrips((prev) =>
              prev.map((t) => (t.id === data.tripId ? { ...t, tripStatus: data.tripStatus } : t))
            );
          }
        });

        socket.on('trip_stop_updated', (data) => {
          if (data && data.seniorName) {
            showToast(`Transport: ${data.seniorName} marked as ${data.checkInStatus} (${data.time})`, 'info');
          }
        });

        socket.on('new_message', (data) => {
          if (data && data.message) {
            const msg = data.message;
            setMessages((prev) => [
              ...prev,
              {
                id: msg._id,
                groupId: msg.groupId,
                senderId: msg.senderId?._id || msg.senderId,
                senderName: msg.senderName,
                senderRole: msg.senderRole,
                text: msg.text,
                time: msg.time,
                readBy: msg.readBy || [],
                imageUrl: msg.imageUrl,
              },
            ]);
          }
        });

        socket.on('medication_taken', (data) => {
          if (data) {
            showToast(`${data.seniorName} took ${data.medicineName} at ${data.takenAt}`, 'success');
          }
        });
      }
    } catch (e) {
      console.warn('Real-time socket initialization skipped:', e.message);
    }

    return () => {
      if (socket) {
        socket.off('sos_alert');
        socket.off('trip_status_changed');
        socket.off('trip_stop_updated');
        socket.off('new_message');
        socket.off('medication_taken');
      }
    };
  }, [showToast]);

  // Serverless resilient polling fallback for emergency SOS & live alerts
  useEffect(() => {
    let isSubscribed = true;

    const pollLiveAlerts = async () => {
      try {
        const sosRes = await sosService.getActiveAlerts();
        if (sosRes?.success && Array.isArray(sosRes.data) && isSubscribed) {
          const mapped = sosRes.data.map((s) => ({
            id: s._id || s.incidentCode,
            incidentCode: s.incidentCode,
            seniorId: s.seniorId,
            seniorName: s.seniorName,
            age: s.age,
            activityTitle: s.activityTitle,
            groupName: s.groupName,
            caretakerName: s.caretakerName,
            location: s.location,
            triggeredAt: s.triggeredAt,
            status: s.status,
            reason: s.medicalAlertNotes || s.reason || 'Emergency Assistance Requested',
            emergencyContact: s.emergencyContact,
            doctorDetails: s.doctorDetails,
          }));
          setSosAlerts(mapped);
        }
      } catch (err) {
        // Silently preserve current alerts
      }
    };

    const interval = setInterval(pollLiveAlerts, 15000);
    return () => {
      isSubscribed = false;
      clearInterval(interval);
    };
  }, []);

  // Auth actions - Genuine database-driven authentication
  const login = async (identifier, password) => {
    try {
      const apiRes = await authService.login(identifier, password);
      const u = apiRes?.user || apiRes?.data?.user;
      const p = apiRes?.profile || apiRes?.data?.profile;
      if (apiRes && apiRes.success && u) {
        const userObj = {
          id: u._id || u.id,
          role: u.role,
          name: u.name,
          email: u.email,
          phone: u.mobile || u.phone,
          avatarInitials: (u.name || 'EC')
            .split(' ')
            .map((s) => s[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          neighborhood: u.neighborhood || 'Model Town',
          city: 'Patiala',
          verificationStatus: u.verificationStatus || p?.verificationStatus || 'Verified',
          active: u.status === 'Active' || u.active !== false,
          mustChangePassword: Boolean(u.mustChangePassword),
          joinedAt: u.createdAt || new Date().toISOString().slice(0, 10),
        };
        setCurrentUser(userObj);
        setCurrentProfile(p || null);
        showToast(`Welcome back, ${userObj.name}!`);
        return { ok: true, user: userObj, profile: p };
      }
      return { ok: false, error: apiRes?.message || 'Authentication failed. Please check your credentials.' };
    } catch (apiErr) {
      const errorMsg =
        apiErr.response?.data?.message ||
        'Invalid credentials. Please verify your email/mobile and password.';
      return { ok: false, error: errorMsg };
    }
  };

  const registerUser = async (payload) => {
    try {
      const apiRes = await authService.register(payload);
      const u = apiRes?.user || apiRes?.data?.user;
      const p = apiRes?.profile || apiRes?.data?.profile;
      if (apiRes && apiRes.success && u) {
        const userObj = {
          id: u._id || u.id,
          role: u.role,
          name: u.name,
          email: u.email,
          phone: u.mobile || u.phone,
          avatarInitials: (u.name || 'EC')
            .split(' ')
            .map((s) => s[0])
            .join('')
            .slice(0, 2)
            .toUpperCase(),
          neighborhood: u.neighborhood || payload.neighborhood || 'Model Town',
          city: 'Patiala',
          verificationStatus: u.verificationStatus || p?.verificationStatus || ((u.role === 'caretaker' || u.role === 'driver') ? 'Pending' : 'Verified'),
          active: true,
          joinedAt: u.createdAt || new Date().toISOString().slice(0, 10),
        };
        setCurrentUser(userObj);
        setCurrentProfile(p || null);
        showToast(`Registration successful! Welcome to ElderConnect, ${userObj.name}.`);
        return { ok: true, user: userObj, profile: p };
      }
      return { ok: false, error: apiRes?.message || 'Registration failed.' };
    } catch (apiErr) {
      const errorMsg =
        apiErr.response?.data?.message ||
        apiErr.response?.data?.errors?.[0]?.message ||
        'Registration failed. Please check your information.';
      return { ok: false, error: errorMsg };
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('elderconnect_token');
    localStorage.removeItem('elderconnect_refresh_token');
    setCurrentUser(null);
    setCurrentProfile(null);
    showToast('You have been logged out safely.', 'info');
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      const res = await authService.changePassword(currentPassword, newPassword);
      if (res && res.success) {
        setCurrentUser((prev) => (prev ? { ...prev, mustChangePassword: false } : prev));
        showToast('Password changed successfully!', 'success');
        return { ok: true, message: res.message };
      }
      return { ok: false, error: res?.message || 'Failed to update password.' };
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to update password.';
      return { ok: false, error: msg };
    }
  };

  // Profile updates
  const updateSeniorProfile = async (seniorId, updates) => {
    setSeniors((prev) => prev.map((s) => (s.id === seniorId || s._id === seniorId ? { ...s, ...updates } : s)));
    try {
      if (seniorId && typeof seniorId === 'string' && seniorId.length === 24) {
        await seniorService.updateSenior(seniorId, updates);
      }
    } catch (err) {
      console.warn('API update failed, local state preserved:', err.message);
    }
    showToast('Senior profile and consent settings updated.');
  };

  const addLinkedSeniorByFamily = (seniorPayload) => {
    const newId = `senior-${Date.now()}`;
    const newSenior = {
      id: newId,
      userId: null,
      familyUserId: currentUser?.id || 'user-family-1',
      name: seniorPayload.name,
      age: Number(seniorPayload.age) || 70,
      dob: seniorPayload.dob || '1956-01-01',
      gender: seniorPayload.gender || 'Female',
      phone: seniorPayload.phone,
      address: seniorPayload.address,
      neighborhood: seniorPayload.neighborhood || 'Model Town',
      distanceKm: 2.5,
      bloodGroup: seniorPayload.bloodGroup || 'O+',
      mobilityLevel: seniorPayload.mobilityLevel || 'Independent',
      preferredTiming: 'Morning (7:00 AM - 11:00 AM)',
      interests: seniorPayload.interests || ['Park Walk', 'Temple Visit'],
      medicalConditions: seniorPayload.medicalConditions || 'None',
      allergies: seniorPayload.allergies || 'None',
      doctorName: seniorPayload.doctorName || 'Dr. Arvind Malhotra',
      doctorPhone: seniorPayload.doctorPhone || '+91 98140 11223',
      emergencyContactName: currentUser?.name || 'Family Guardian',
      emergencyContactPhone: currentUser?.phone || '+91 98765 43211',
      verificationStatus: seniorPayload.consentRecorded ? 'Verified' : 'Pending Consent',
      maskedIdRef: maskIdNumber(seniorPayload.govId || '445566778899'),
      consent: {
        familyConsentRecorded: Boolean(seniorPayload.consentRecorded),
        shareMedicalWithCaretaker: true,
        shareMedStatusWithFamily: true,
        shareLocationDuringTrip: true,
        familyCanBook: true,
      },
    };
    setSeniors((prev) => [newSenior, ...prev]);
    if (currentUser?.role === 'family') {
      const updatedUser = {
        ...currentUser,
        linkedSeniorIds: [...(currentUser.linkedSeniorIds || []), newId],
      };
      setCurrentUser(updatedUser);
      setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updatedUser : u)));
    }
    showToast(`Senior profile for ${newSenior.name} created with consent.`);
    return newSenior;
  };

  // Activity Management (Admin)
  const saveActivity = (activityData) => {
    if (activityData.id) {
      setActivities((prev) => prev.map((a) => (a.id === activityData.id ? { ...a, ...activityData } : a)));
      showToast(`Activity "${activityData.title}" updated.`);
    } else {
      const newAct = {
        ...activityData,
        id: `act-${Date.now()}`,
        bookedSeats: 0,
        status: activityData.status || 'Published',
      };
      setActivities((prev) => [newAct, ...prev]);
      addNotification({
        targetRoles: ['senior', 'family'],
        title: 'New Activity Published Nearby',
        message: `${newAct.title} on ${newAct.date} at ${newAct.venue} (₹${newAct.price}).`,
        type: 'activity',
      });
      showToast(`New activity "${newAct.title}" published.`);
    }
  };

  const deleteActivity = (activityId) => {
    setActivities((prev) => prev.filter((a) => a.id !== activityId));
    showToast('Activity removed.', 'info');
  };

  const toggleActivityStatus = (activityId) => {
    setActivities((prev) =>
      prev.map((a) =>
        a.id === activityId ? { ...a, status: a.status === 'Published' ? 'Cancelled' : 'Published' } : a
      )
    );
    showToast('Activity status updated.');
  };

  // Group Formation & 9-step Booking / Payment
  const completeBookingFlow = ({
    activity,
    senior,
    groupType,
    preferredSize,
    guestProfiles,
    existingGroupId,
    paymentMode,
    simulateSuccess = true,
  }) => {
    const seatsNeeded = 1 + (groupType === 'Private' ? guestProfiles.length : 0);
    let targetGroupId = existingGroupId;
    let targetGroupName = '';

    if (existingGroupId) {
      const existing = groups.find((g) => g.id === existingGroupId);
      if (existing) {
        targetGroupName = existing.name;
        const alreadyIn = existing.members.some((m) => m.seniorId === senior.id);
        if (!alreadyIn) {
          const updatedMembers = [
            ...existing.members,
            {
              seniorId: senior.id,
              name: senior.name,
              neighborhood: senior.neighborhood,
              mobility: senior.mobilityLevel,
              isGuest: false,
              paid: simulateSuccess,
            },
          ];
          const newStatus =
            updatedMembers.length >= existing.preferredSize && simulateSuccess ? 'Confirmed' : existing.status;
          setGroups((prev) =>
            prev.map((g) => (g.id === existingGroupId ? { ...g, members: updatedMembers, status: newStatus } : g))
          );
        }
      }
    } else {
      targetGroupId = `grp-${Date.now()}`;
      targetGroupName =
        groupType === 'Private'
          ? `${senior.name.split(' ')[0]}'s Private Group`
          : `${senior.neighborhood} ${activity.category} Circle`;

      const peerPool = seniors
        .filter((s) => s.id !== senior.id)
        .slice(0, Math.max(0, (preferredSize || 4) - 1));

      const members =
        groupType === 'Private'
          ? [
              {
                seniorId: senior.id,
                name: senior.name,
                neighborhood: senior.neighborhood,
                mobility: senior.mobilityLevel,
                isGuest: false,
                paid: simulateSuccess,
              },
              ...guestProfiles.map((g, idx) => ({
                seniorId: `guest-${Date.now()}-${idx}`,
                name: `${g.name} (Guest)`,
                neighborhood: senior.neighborhood,
                mobility: g.mobility || 'Independent',
                relation: g.relation || 'Friend',
                isGuest: true,
                paid: simulateSuccess,
              })),
            ]
          : [
              {
                seniorId: senior.id,
                name: senior.name,
                neighborhood: senior.neighborhood,
                mobility: senior.mobilityLevel,
                isGuest: false,
                paid: simulateSuccess,
              },
              ...peerPool.map((p) => ({
                seniorId: p.id,
                name: p.name,
                neighborhood: p.neighborhood,
                mobility: p.mobilityLevel,
                isGuest: false,
                paid: true,
              })),
            ];

      const newGroup = {
        id: targetGroupId,
        name: targetGroupName,
        activityId: activity.id,
        activityTitle: activity.title,
        type: groupType,
        preferredSize: preferredSize || 4,
        status: simulateSuccess && members.length >= 4 ? 'Confirmed' : 'Forming',
        caretakerId: 'caretaker-1',
        driverId: null,
        matchingCriteria: {
          distanceRange: groupType === 'Private' ? 'Private Invitation' : '1.8 – 4.2 km',
          commonInterests: [activity.category, ...(senior.interests?.slice(0, 1) || [])],
          mobilityCompatibility: activity.mobilityRequirement,
          preferredTiming: activity.time,
          matchScore: groupType === 'Private' ? 100 : 93,
        },
        members,
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setGroups((prev) => [newGroup, ...prev]);
    }

    const totalAmount = activity.price * seatsNeeded;
    const bookingId = `BK-2026-${Math.floor(200 + Math.random() * 799)}`;
    const receiptId = simulateSuccess ? `REC-${Math.floor(10000 + Math.random() * 89999)}` : null;

    const newBooking = {
      id: bookingId,
      receiptId,
      seniorId: senior.id,
      seniorName: senior.name,
      bookedByRole: currentUser?.role || 'senior',
      activityId: activity.id,
      activityTitle: activity.title,
      date: activity.date,
      time: activity.time,
      venue: activity.venue,
      groupId: targetGroupId,
      groupName: targetGroupName,
      groupType,
      seatsBooked: seatsNeeded,
      amount: totalAmount,
      paymentMode,
      paymentStatus: simulateSuccess ? 'Paid' : 'Payment Pending',
      bookingStatus: simulateSuccess ? 'Confirmed' : 'Seat Held (Retry Payment)',
      caretakerId: 'caretaker-1',
      tripId: null,
      createdAt: `${new Date().toISOString().slice(0, 10)} ${formatTimeNow()}`,
    };

    setBookings((prev) => [newBooking, ...prev]);

    const newPayment = {
      id: `PAY-${Math.floor(600 + Math.random() * 399)}`,
      bookingId,
      userName: currentUser?.role === 'family' ? `${currentUser.name} (for ${senior.name})` : senior.name,
      activityTitle: activity.title,
      amount: totalAmount,
      mode: paymentMode,
      status: simulateSuccess ? 'Paid' : 'Failed - Retry Offered',
      date: new Date().toISOString().slice(0, 10),
      refundAmount: 0,
    };
    setPayments((prev) => [newPayment, ...prev]);

    if (simulateSuccess) {
      setActivities((prev) =>
        prev.map((a) =>
          a.id === activity.id
            ? { ...a, bookedSeats: Math.min(a.totalSeats, a.bookedSeats + seatsNeeded) }
            : a
        )
      );
      addNotification({
        targetRoles: ['senior', 'family', 'admin'],
        title: 'Booking & Advance Payment Confirmed',
        message: `${senior.name}'s seat(s) for ${activity.title} confirmed. Receipt ${receiptId} issued.`,
        type: 'booking',
      });
      showToast(`Booking ${bookingId} confirmed! Receipt ${receiptId} generated.`);
    } else {
      showToast('Simulated payment failed. Your seat is held briefly — you can retry anytime.', 'error');
    }

    return newBooking;
  };

  const retryBookingPayment = (bookingId, paymentMode = 'UPI') => {
    const receiptId = `REC-${Math.floor(10000 + Math.random() * 89999)}`;
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              receiptId,
              paymentMode,
              paymentStatus: 'Paid',
              bookingStatus: 'Confirmed',
            }
          : b
      )
    );
    setPayments((prev) =>
      prev.map((p) => (p.bookingId === bookingId ? { ...p, status: 'Paid', mode: paymentMode } : p))
    );
    showToast(`Payment succeeded! Receipt ${receiptId} issued.`);
  };

  const cancelBooking = (bookingId) => {
    const target = bookings.find((b) => b.id === bookingId);
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              bookingStatus: 'Cancelled',
              paymentStatus: b.paymentStatus === 'Paid' ? 'Refund Initiated (100%)' : 'Cancelled',
            }
          : b
      )
    );
    if (target) {
      setPayments((prev) =>
        prev.map((p) =>
          p.bookingId === bookingId && p.status === 'Paid'
            ? { ...p, status: 'Refunded', refundAmount: p.amount }
            : p
        )
      );
      addNotification({
        targetRoles: ['senior', 'family', 'admin'],
        title: 'Booking Cancelled',
        message: `Booking ${bookingId} (${target.activityTitle}) cancelled. Refund processed per policy.`,
        type: 'booking',
      });
    }
    showToast('Booking cancelled and refund initiated per policy.', 'info');
  };

  // Group Caretaker Assignment (Admin)
  const assignCaretakerToGroup = (groupId, caretakerId) => {
    setGroups((prev) => prev.map((g) => (g.id === groupId ? { ...g, caretakerId } : g)));
    const ct = caretakers.find((c) => c.id === caretakerId);
    addNotification({
      targetRoles: ['caretaker', 'senior', 'family'],
      title: 'Caretaker Assigned',
      message: `${ct?.name || 'Verified Caretaker'} has been assigned to your group.`,
      type: 'caretaker',
    });
    showToast(`Assigned ${ct?.name} to group.`);
  };

  // Transport & Trip Management (Caretaker & Driver)
  const bookTransportForGroup = (groupId, driverId) => {
    const grp = groups.find((g) => g.id === groupId);
    const act = activities.find((a) => a.id === grp?.activityId);
    const drv = drivers.find((d) => d.id === driverId) || drivers[0];
    const ct = caretakers.find((c) => c.id === grp?.caretakerId) || caretakers[0];
    if (!grp || !drv) return null;

    const newTrip = {
      id: `trip-${Date.now()}`,
      groupId: grp.id,
      groupName: grp.name,
      activityId: grp.activityId,
      activityTitle: grp.activityTitle,
      date: act?.date || '2026-11-16',
      pickupWindow: '08:00 AM',
      destination: act?.venue || 'Activity Venue',
      caretakerId: ct.id,
      caretakerName: ct.name,
      driverId: drv.id,
      driverName: drv.name,
      vehicle: `${drv.vehicleModel} (${drv.vehicleNumber})`,
      driverAcceptance: 'Pending',
      tripStatus: 'Requested',
      stops: grp.members.map((m, idx) => {
        const s = seniors.find((sn) => sn.id === m.seniorId);
        return {
          order: idx + 1,
          seniorId: m.seniorId,
          seniorName: m.name,
          address: s?.address || `${m.neighborhood}, Patiala`,
          eta: `08:${String(idx * 10).padStart(2, '0')} AM`,
          assistanceNote: `${m.mobility} support`,
          checkInStatus: 'Waiting',
          pickedUpAt: null,
          arrivedVenueAt: null,
          droppedOffAt: null,
        };
      }),
    };

    setTrips((prev) => [newTrip, ...prev]);
    setGroups((prev) => prev.map((g) => (g.id === groupId ? { ...g, driverId: drv.id } : g)));
    addNotification({
      targetRoles: ['driver', 'family'],
      title: 'Transport Booked',
      message: `Multi-stop trip booked for ${grp.name} with driver ${drv.name}.`,
      type: 'transport',
    });
    showToast(`Transport booked with ${drv.name}. Waiting for driver acceptance.`);
    return newTrip;
  };

  const respondToTrip = (tripId, accept) => {
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        if (accept) {
          return { ...t, driverAcceptance: 'Accepted', tripStatus: 'On the way' };
        }
        // Reassign to backup driver
        const backup = drivers.find((d) => d.id !== t.driverId) || drivers[0];
        return {
          ...t,
          driverId: backup.id,
          driverName: backup.name,
          vehicle: `${backup.vehicleModel} (${backup.vehicleNumber})`,
          driverAcceptance: 'Pending',
          tripStatus: 'Reassigned',
        };
      })
    );
    showToast(accept ? 'Trip accepted! Navigation route is ready.' : 'Trip declined. Reassigned to next available driver.', accept ? 'success' : 'info');
  };

  const updateTripStatus = (tripId, status) => {
    setTrips((prev) => prev.map((t) => (t.id === tripId ? { ...t, tripStatus: status } : t)));
    if (status === 'Arrived at destination' || status === 'Trip completed') {
      const tr = trips.find((t) => t.id === tripId);
      addNotification({
        targetRoles: ['family', 'senior'],
        title: status,
        message: `${tr?.activityTitle || 'Group outing'}: ${status} safely.`,
        type: 'pickup',
      });
    }
    showToast(`Trip status updated to "${status}".`);
  };

  const updateStopCheckIn = (tripId, seniorId, newStatus) => {
    const now = formatTimeNow();
    let seniorName = '';
    setTrips((prev) =>
      prev.map((t) => {
        if (t.id !== tripId) return t;
        return {
          ...t,
          stops: t.stops.map((st) => {
            if (st.seniorId !== seniorId) return st;
            seniorName = st.seniorName;
            return {
              ...st,
              checkInStatus: newStatus,
              pickedUpAt: newStatus === 'Picked Up' ? now : st.pickedUpAt,
              arrivedVenueAt: newStatus === 'At Venue' ? now : st.arrivedVenueAt,
              droppedOffAt: newStatus === 'Dropped Off' ? now : st.droppedOffAt,
            };
          }),
        };
      })
    );
    addNotification({
      targetRoles: ['family', 'senior'],
      title: `Member ${newStatus}`,
      message: `${seniorName || 'Group member'} marked as "${newStatus}" at ${now}.`,
      type: 'pickup',
    });
    showToast(`${seniorName || 'Member'} marked as ${newStatus} (${now}).`);
  };

  // Medication actions
  const markMedicationTaken = (medId) => {
    const now = formatTimeNow();
    const target = medications.find((m) => m.id === medId);
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, status: 'Taken', takenAt: now, secondReminderSent: false }
          : m
      )
    );
    if (target) {
      addNotification({
        targetRoles: ['family', 'caretaker'],
        title: 'Medication Taken',
        message: `${target.seniorName} marked ${target.medicineName} as Taken at ${now}.`,
        type: 'medication',
      });
      showToast(`${target.medicineName} marked as Taken at ${now}.`);
    }
  };

  const simulateMissedMedication = (medId) => {
    const target = medications.find((m) => m.id === medId);
    setMedications((prev) =>
      prev.map((m) =>
        m.id === medId
          ? { ...m, status: 'Missed', secondReminderSent: true, caretakerAlerted: true }
          : m
      )
    );
    if (target) {
      addNotification({
        targetRoles: ['senior', 'caretaker', 'family'],
        title: 'Missed Dose Alert (Simulated 15-min Escalation)',
        message: `Second reminder sent for ${target.medicineName} (${target.seniorName}). Caretaker alerted.`,
        type: 'medication',
      });
      showToast(`Simulated 15-min missed dose: second reminder & caretaker alert sent!`, 'warning');
    }
  };

  const addMedicationReminder = (med) => {
    const newMed = {
      ...med,
      id: `med-${Date.now()}`,
      status: 'Upcoming',
      takenAt: null,
      secondReminderSent: false,
      caretakerAlerted: false,
    };
    setMedications((prev) => [newMed, ...prev]);
    showToast(`Added reminder for ${med.medicineName}.`);
  };

  // Chat & Communication
  const sendChatMessage = (groupId, text, imageTag = null) => {
    if (!text?.trim() && !imageTag) return;
    const newMsg = {
      id: `msg-${Date.now()}`,
      groupId,
      senderId: currentUser?.id || 'user-senior-1',
      senderName: currentUser ? `${currentUser.name}${currentUser.role !== 'senior' ? ` (${currentUser.role})` : ''}` : 'Ramesh Gupta',
      senderRole: currentUser?.role || 'senior',
      text: text.trim(),
      time: formatTimeNow(),
      readBy: [currentUser?.name || 'You'],
      imageTag,
    };
    setMessages((prev) => [...prev, newMsg]);
    if (imageTag) {
      addNotification({
        targetRoles: ['family', 'senior'],
        title: 'New Outing Photo Shared',
        message: `${currentUser?.name || 'Caretaker'} shared a photo update in group chat.`,
        type: 'chat',
      });
    }
  };

  const markNotificationRead = (notifId) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read.', 'info');
  };

  // Emergency SOS Workflow (Simulated)
  const triggerSOSAlert = (seniorObj, reason = 'Senior pressed Emergency SOS button') => {
    const seniorData =
      seniorObj ||
      currentProfile ||
      seniors.find(
        (s) =>
          s.id === currentUser?.linkedSeniorId ||
          s.userId === currentUser?.id ||
          s._id === currentUser?.id ||
          s.id === currentUser?.id
      ) || {
        id: currentUser?.id || 'SENIOR-ALERT',
        name: currentUser?.name || 'Senior Citizen',
        age: 70,
        neighborhood: 'Patiala',
        emergencyContactName: 'Family Caregiver',
        emergencyContactPhone: '+91 98140 00000',
        doctorName: 'Primary Care Doctor',
        doctorPhone: '+91 98140 11111',
      };

    const assignedBooking = bookings.find(
      (b) =>
        (b.seniorId === seniorData.id || b.seniorId === seniorData._id) &&
        b.bookingStatus === 'Confirmed'
    );
    const assignedCaretaker = assignedBooking?.caretakerId
      ? caretakers.find((c) => c.id === assignedBooking.caretakerId || c._id === assignedBooking.caretakerId)
      : null;

    const newAlert = {
      id: `SOS-2026-${Math.floor(10 + Math.random() * 89)}`,
      seniorId: seniorData.id || seniorData._id || 'SENIOR-ALERT',
      seniorName: seniorData.name,
      age: seniorData.age || 70,
      activityTitle: assignedBooking?.activityTitle || 'Current Outing Assignment',
      groupName: assignedBooking?.groupName || 'Local Outing Circle',
      caretakerId: assignedCaretaker?.id || assignedCaretaker?._id || 'NGO-DISPATCH',
      caretakerName: assignedCaretaker?.name || 'Assigned Certified NGO Caretaker',
      location: `${seniorData.neighborhood || 'Patiala'}, Patiala (GPS LBS Active)`,
      triggeredAt: `${new Date().toISOString().slice(0, 10)} ${formatTimeNow()}`,
      reason,
      status: 'Active',
      acknowledgedBy: null,
      resolvedAt: null,
      emergencyContact: `${seniorData.emergencyContactName || 'Family'} (${seniorData.emergencyContactPhone || 'Not provided'})`,
      doctorDetails: `${seniorData.doctorName || 'Doctor'} (${seniorData.doctorPhone || 'Not provided'})`,
      simulatedNote: 'SIMULATED FRONTEND SOS ALERT — No real emergency services contacted.',
    };

    setSosAlerts((prev) => [newAlert, ...prev]);
    addNotification({
      targetRoles: ['caretaker', 'family', 'admin'],
      title: 'EMERGENCY SOS ALERT TRIGGERED',
      message: `${seniorData.name} triggered an SOS alert. Caretaker, family & admin notified.`,
      type: 'sos',
    });
    showToast('Emergency SOS Alert activated and dispatched to Caretaker, Family & Admin.', 'error');

    // Broadcast via backend REST API & WebSockets
    try {
      sosService
        .triggerSOS({
          seniorId: seniorData.id || seniorData._id,
          location: newAlert.location,
          reason,
          activityTitle: newAlert.activityTitle,
          groupName: newAlert.groupName,
        })
        .catch(() => {});
    } catch (e) {
      // non-blocking
    }
    return newAlert;
  };

  const acknowledgeSOSAlert = (alertId) => {
    const by = `${currentUser?.name || 'Caretaker'} (${formatTimeNow()})`;
    setSosAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'Acknowledged', acknowledgedBy: by } : a))
    );
    addNotification({
      targetRoles: ['senior', 'family', 'admin'],
      title: 'SOS Acknowledged',
      message: `Emergency alert ${alertId} acknowledged by ${by}.`,
      type: 'sos',
    });
    showToast('SOS Alert acknowledged.');
  };

  const resolveSOSAlert = (alertId) => {
    const now = `${new Date().toISOString().slice(0, 10)} ${formatTimeNow()}`;
    setSosAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, status: 'Resolved', resolvedAt: now } : a))
    );
    showToast('SOS Incident marked as Resolved.');
  };

  // Admin Verification & User Actions
  const toggleUserActive = (userId) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)));
    showToast('User account status updated.');
  };

  const reviewCaretaker = (caretakerId, approve) => {
    setCaretakers((prev) =>
      prev.map((c) => {
        if (c.id !== caretakerId) return c;
        return {
          ...c,
          verificationStatus: approve ? 'Approved' : 'Rejected',
          backgroundStatus: approve ? 'Police & NGO Verified' : 'Rejected by Admin',
          badges: approve
            ? ['Identity Verified', 'Background Checked', 'First Aid Certified', 'Elder Care Trained']
            : [],
          documents: c.documents.map((d) => ({ ...d, status: approve ? 'Verified' : 'Rejected' })),
        };
      })
    );
    const ct = caretakers.find((c) => c.id === caretakerId);
    if (ct) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === ct.userId ? { ...u, verificationStatus: approve ? 'Verified' : 'Rejected' } : u
        )
      );
    }
    addNotification({
      targetRoles: ['caretaker'],
      title: approve ? 'Caretaker Verification Approved!' : 'Verification Update',
      message: approve
        ? 'Your credentials have been approved. Verified badges are now visible.'
        : 'Your caretaker verification requires document resubmission.',
      type: 'verification',
    });
    showToast(approve ? 'Caretaker approved & verified badges issued.' : 'Caretaker application rejected.', approve ? 'success' : 'info');
  };

  const resetDemoData = () => {
    clearAllElderConnectStorage();
    setUsers(DEMO_USERS);
    setSeniors(INITIAL_SENIORS);
    setCaretakers(INITIAL_CARETAKERS);
    setDrivers(INITIAL_DRIVERS);
    setActivities(INITIAL_ACTIVITIES);
    setGroups(INITIAL_GROUPS);
    setBookings(INITIAL_BOOKINGS);
    setPayments(INITIAL_PAYMENTS);
    setTrips(INITIAL_TRIPS);
    setMedications(INITIAL_MEDICATIONS);
    setMessages(INITIAL_MESSAGES);
    setNotifications(INITIAL_NOTIFICATIONS);
    setSosAlerts(INITIAL_SOS_ALERTS);
    setSettings(INITIAL_SETTINGS);
    showToast('All demo data reset to default values.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        users,
        currentUser,
        currentProfile,
        setCurrentProfile,
        isAuthenticated: Boolean(currentUser),
        seniors,
        caretakers,
        drivers,
        activities,
        groups,
        bookings,
        payments,
        trips,
        medications,
        messages,
        notifications,
        sosAlerts,
        settings,
        setSettings,
        accessibility,
        toggleLargeText,
        toggleHighContrast,
        toasts,
        showToast,
        dismissToast,
        login,
        registerUser,
        logout,
        changePassword,
        updateSeniorProfile,
        addLinkedSeniorByFamily,
        saveActivity,
        deleteActivity,
        toggleActivityStatus,
        completeBookingFlow,
        retryBookingPayment,
        cancelBooking,
        assignCaretakerToGroup,
        bookTransportForGroup,
        respondToTrip,
        updateTripStatus,
        updateStopCheckIn,
        markMedicationTaken,
        simulateMissedMedication,
        addMedicationReminder,
        sendChatMessage,
        markNotificationRead,
        markAllNotificationsRead,
        triggerSOSAlert,
        acknowledgeSOSAlert,
        resolveSOSAlert,
        toggleUserActive,
        reviewCaretaker,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
