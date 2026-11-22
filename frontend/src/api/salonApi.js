const API_BASE_URL = 'http://localhost:8000/api';

export const salonApi = {
  async getServices() {
    const res = await fetch(`${API_BASE_URL}/services`);
    if (!res.ok) throw new Error('Failed to fetch services');
    return res.json();
  },

  async getStylists() {
    const res = await fetch(`${API_BASE_URL}/stylists`);
    if (!res.ok) throw new Error('Failed to fetch stylists');
    return res.json();
  },

  async getAvailability(stylistId, dateStr) {
    const res = await fetch(`${API_BASE_URL}/availability?stylist_id=${encodeURIComponent(stylistId)}&target_date=${encodeURIComponent(dateStr)}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to fetch slots' }));
      throw new Error(err.detail || 'Failed to fetch slots');
    }
    return res.json();
  },

  async createBooking(payload) {
    const res = await fetch(`${API_BASE_URL}/appointments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Failed to book slot' }));
      throw new Error(err.detail || 'Failed to book slot');
    }
    return res.json();
  },

  async lookupBookings(phone) {
    const res = await fetch(`${API_BASE_URL}/appointments/lookup?phone=${encodeURIComponent(phone)}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Lookup failed' }));
      throw new Error(err.detail || 'Lookup failed');
    }
    return res.json();
  },

  async cancelBooking(appointmentId, payload) {
    const res = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Cancellation failed' }));
      throw new Error(err.detail || 'Cancellation failed');
    }
    return res.json();
  }
};
