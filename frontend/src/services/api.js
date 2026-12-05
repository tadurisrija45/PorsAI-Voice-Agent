
/**
 * Sunrise Salon API Service Interface
 */

import { SERVICES, STYLISTS, SALON_INFO } from '../data/salonData';

const API_BASE = 'https://sunrise-salon-backend-94ne.onrender.com/api/v1';
const HEALTH_URL = 'https://sunrise-salon-backend-94ne.onrender.com/health';

export const salonApi = {
  async checkBackendHealth() {
    try {
      const res = await fetch(HEALTH_URL);
      if (res.ok) return await res.json();
      return { status: 'offline' };
    } catch {
      return { status: 'offline', message: 'Backend server not currently connected.' };
    }
  },

  async getServices() {
    try {
      const res = await fetch(`${API_BASE}/services`);
      if (res.ok) return await res.json();
    } catch {}
    return SERVICES;
  },

  async getStylists() {
    try {
      const res = await fetch(`${API_BASE}/stylists`);
      if (res.ok) return await res.json();
    } catch {}
    return STYLISTS;
  },

  getAvailableSlotsForDate(stylistId, dateString) {
    const stylist = STYLISTS.find(s => s.id === stylistId);
    if (!stylist) return [];

    const date = new Date(dateString + 'T00:00:00');
    const dayOfWeek = date.getDay();

    if (dayOfWeek === 0) return [];
    if (!stylist.availableDaysIndices.includes(dayOfWeek)) return [];

    const slots = [];
    for (let hour = stylist.startHour; hour < stylist.endHour; hour++) {
      const formattedHour = hour > 12 ? hour - 12 : hour;
      const ampm = hour >= 12 ? 'PM' : 'AM';
      slots.push(`${formattedHour}:00 ${ampm}`);
      slots.push(`${formattedHour}:30 ${ampm}`);
    }
    return slots;
  },

  async getStylistAvailability(stylistId, dateString) {
    try {
      const res = await fetch(`${API_BASE}/stylists/${stylistId}/availability?date=${dateString}`);
      if (res.ok) {
        const data = await res.json();
        return data.slots || [];
      }
    } catch {}
    return this.getAvailableSlotsForDate(stylistId, dateString);
  },

  async createAppointment(appointmentPayload) {
    const res = await fetch(`${API_BASE}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(appointmentPayload)
    });
    if (res.ok) return await res.json();
    const err = await res.json();
    throw new Error(err.detail || 'Booking failed');
  },

  async lookupAppointment(query) {
    const res = await fetch(`${API_BASE}/appointments/lookup?query=${encodeURIComponent(query)}`);
    if (res.ok) return await res.json();
    const err = await res.json();
    throw new Error(err.detail || 'Appointment lookup failed');
  },

  async cancelAppointment(bookingCode, reason) {
    const res = await fetch(`${API_BASE}/appointments/${bookingCode}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });
    if (res.ok) return await res.json();
    const err = await res.json();
    throw new Error(err.detail || 'Cancellation failed');
  },

  async rescheduleAppointment(bookingCode, newDate, newTime) {
    const res = await fetch(`${API_BASE}/appointments/${bookingCode}/reschedule`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ new_date: newDate, new_time: newTime })
    });
    if (res.ok) return await res.json();
    const err = await res.json();
    throw new Error(err.detail || 'Rescheduling failed');
  },

  async getAdminStats() {
    try {
      const res = await fetch(`${API_BASE}/admin/stats`);
      if (res.ok) return await res.json();
    } catch {}
    return null;
  },

  async getAdminAppointments() {
    try {
      const res = await fetch(`${API_BASE}/admin/appointments`);
      if (res.ok) return await res.json();
    } catch {}
    return [];
  },

  async updateAppointmentStatus(bookingCode, status) {
    const res = await fetch(`${API_BASE}/admin/appointments/${bookingCode}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    if (res.ok) return await res.json();
    const err = await res.json();
    throw new Error(err.detail || 'Failed to update status');
  },

  async getVoiceSession(roomName = 'sunrise-salon-reception', participantIdentity = null) {
    const identity = participantIdentity || ('customer-' + Math.random().toString(36).substring(2, 9));
    const res = await fetch(`${API_BASE}/voice/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        room_name: roomName,
        participant_identity: identity
      })
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `Failed to obtain voice session: ${res.statusText}`);
    }
    return await res.json();
  }
};
