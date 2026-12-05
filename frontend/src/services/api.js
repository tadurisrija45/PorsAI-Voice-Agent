/**
 * Sunrise Salon API Service Interface
 * Prepares real endpoints for future FastAPI integration.
 * Currently provides fallback to curated salon data while exposing backend availability status.
 */

import { SERVICES, STYLISTS, SALON_INFO } from '../data/salonData';

const API_BASE = '/api/v1';

export const salonApi = {
  // Check whether backend is online
  async checkBackendHealth() {
    try {
      const res = await fetch('/health');
      if (res.ok) {
        return await res.json();
      }
      return { status: 'offline' };
    } catch {
      return { status: 'offline', message: 'Backend server not currently connected.' };
    }
  },

  // Services
  async getServices() {
    try {
      const res = await fetch(`${API_BASE}/services`);
      if (res.ok) return await res.json();
    } catch {
      // Fallback to static catalog for Stage 2 UI presentation
    }
    return SERVICES;
  },

  // Stylists
  async getStylists() {
    try {
      const res = await fetch(`${API_BASE}/stylists`);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return STYLISTS;
  },

  // Generate available 30-min slots for a stylist on a specific date based on business rules
  getAvailableSlotsForDate(stylistId, dateString) {
    const stylist = STYLISTS.find(s => s.id === stylistId);
    if (!stylist) return [];

    const date = new Date(dateString + 'T00:00:00');
    const dayOfWeek = date.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat

    // Sunday closed
    if (dayOfWeek === 0) {
      return [];
    }

    // Check if stylist works on this day
    if (!stylist.availableDaysIndices.includes(dayOfWeek)) {
      return [];
    }

    // Generate 30-minute intervals within stylist hours
    const slots = [];
    for (let hour = stylist.startHour; hour < stylist.endHour; hour++) {
      const formattedHour = hour > 12 ? hour - 12 : hour;
      const ampm = hour >= 12 ? 'PM' : 'AM';
      slots.push(`${formattedHour}:00 ${ampm}`);
      slots.push(`${formattedHour}:30 ${ampm}`);
    }

    return slots;
  },

  // Get dynamic availability from backend
  async getStylistAvailability(stylistId, dateString) {
    try {
      const res = await fetch(`${API_BASE}/stylists/${stylistId}/availability?date=${dateString}`);
      if (res.ok) {
        const data = await res.json();
        return data.slots || [];
      }
    } catch {
      // Fallback to static slot calculation
    }
    return this.getAvailableSlotsForDate(stylistId, dateString);
  },

  // Create appointment
  async createAppointment(appointmentPayload) {
    try {
      const res = await fetch(`${API_BASE}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentPayload)
      });
      if (res.ok) return await res.json();
      const err = await res.json();
      throw new Error(err.detail || 'Booking failed');
    } catch (e) {
      throw e;
    }
  },

  // Lookup appointment by phone or reference code
  async lookupAppointment(query) {
    try {
      const res = await fetch(`${API_BASE}/appointments/lookup?query=${encodeURIComponent(query)}`);
      if (res.ok) return await res.json();
      const err = await res.json();
      throw new Error(err.detail || 'Appointment lookup failed');
    } catch (e) {
      throw e;
    }
  },

  // Cancel appointment
  async cancelAppointment(bookingCode, reason) {
    try {
      const res = await fetch(`${API_BASE}/appointments/${bookingCode}/cancel`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      if (res.ok) return await res.json();
      const err = await res.json();
      throw new Error(err.detail || 'Cancellation failed');
    } catch (e) {
      throw e;
    }
  },

  // Reschedule appointment
  async rescheduleAppointment(bookingCode, newDate, newTime) {
    try {
      const res = await fetch(`${API_BASE}/appointments/${bookingCode}/reschedule`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ new_date: newDate, new_time: newTime })
      });
      if (res.ok) return await res.json();
      const err = await res.json();
      throw new Error(err.detail || 'Rescheduling failed');
    } catch (e) {
      throw e;
    }
  },

  // Admin stats
  async getAdminStats() {
    try {
      const res = await fetch(`${API_BASE}/admin/stats`);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return null;
  },

  // Admin appointments list
  async getAdminAppointments() {
    try {
      const res = await fetch(`${API_BASE}/admin/appointments`);
      if (res.ok) return await res.json();
    } catch {
      // Fallback
    }
    return [];
  },

  // Admin update appointment status
  async updateAppointmentStatus(bookingCode, status) {
    try {
      const res = await fetch(`${API_BASE}/admin/appointments/${bookingCode}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) return await res.json();
      const err = await res.json();
      throw new Error(err.detail || 'Failed to update status');
    } catch (e) {
      throw e;
    }
  },

  // Voice session for LiveKit WebRTC connection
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
