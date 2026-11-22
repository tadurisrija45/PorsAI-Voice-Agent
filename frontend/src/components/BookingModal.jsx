import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, User, Phone, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { STYLISTS, SERVICES, SALON_INFO } from '../data/salonData';
import { salonApi } from '../api/salonApi';

export default function BookingModal({ isOpen, onClose, preselectedService, preselectedStylist }) {
  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'manage'
  
  // Booking Form State
  const [selectedStylistId, setSelectedStylistId] = useState(
    preselectedStylist ? preselectedStylist.id : STYLISTS[0].id
  );
  const [selectedServiceId, setSelectedServiceId] = useState(
    preselectedService ? preselectedService.id : SERVICES[0].id
  );
  
  // Default to tomorrow's date formatted as YYYY-MM-DD
  const getDefaultDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    // If tomorrow is Sunday, advance to Monday
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  };

  const [selectedDate, setSelectedDate] = useState(getDefaultDate());
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submittedBooking, setSubmittedBooking] = useState(null);
  const [submitError, setSubmitError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Cancellation / Lookup State
  const [cancelPhone, setCancelPhone] = useState('');
  const [foundBookings, setFoundBookings] = useState([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [cancelStatus, setCancelStatus] = useState(null);

  const currentStylist = STYLISTS.find(s => s.id === selectedStylistId) || STYLISTS[0];
  const availableServices = SERVICES.filter(s => s.stylist === currentStylist.name);

  // Sync preselected props
  useEffect(() => {
    if (preselectedStylist) setSelectedStylistId(preselectedStylist.id);
    if (preselectedService) {
      setSelectedServiceId(preselectedService.id);
      const matchStylist = STYLISTS.find(st => st.name === preselectedService.stylist);
      if (matchStylist) setSelectedStylistId(matchStylist.id);
    }
  }, [preselectedStylist, preselectedService]);

  // Fetch live slots whenever stylist or date changes
  useEffect(() => {
    if (!isOpen || !selectedStylistId || !selectedDate) return;

    let isMounted = true;
    setLoadingSlots(true);
    setSubmitError(null);

    salonApi.getAvailability(selectedStylistId, selectedDate)
      .then((data) => {
        if (!isMounted) return;
        setAvailableSlots(data.available_slots || []);
        if (data.available_slots && data.available_slots.length > 0) {
          setSelectedTime(data.available_slots[0]);
        } else {
          setSelectedTime('');
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn("Could not fetch slots from API, falling back to offline schedule:", err);
        // Fallback default slots
        const fallback = currentStylist.id === 'anita-rao' 
          ? ['10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30']
          : currentStylist.id === 'rahul-shetty'
          ? ['16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30']
          : ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
        setAvailableSlots(fallback);
        setSelectedTime(fallback[0]);
      })
      .finally(() => {
        if (isMounted) setLoadingSlots(false);
      });

    return () => { isMounted = false; };
  }, [isOpen, selectedStylistId, selectedDate]);

  if (!isOpen) return null;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);

    try {
      // Build ISO start time
      const timeParts = selectedTime.split(':');
      const startDateTimeStr = `${selectedDate}T${timeParts[0].padStart(2, '0')}:${timeParts[1].padStart(2, '0')}:00+05:30`;

      const response = await salonApi.createBooking({
        customer_name: customerName,
        customer_phone: customerPhone,
        service_id: selectedServiceId,
        stylist_id: selectedStylistId,
        start_time: startDateTimeStr
      });

      setSubmittedBooking({
        reference: response.reference,
        stylist: response.stylist_name,
        service: response.service_name,
        price: response.price,
        timeDisplay: response.start_time_ist,
        customerName: response.customer_name,
        customerPhone: response.customer_phone
      });

    } catch (err) {
      setSubmitError(err.message || "Failed to create booking. Please check that slot is still available.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLookup = async (e) => {
    e.preventDefault();
    if (!cancelPhone) return;
    setLookupLoading(true);
    setCancelStatus(null);

    try {
      const results = await salonApi.lookupBookings(cancelPhone);
      setFoundBookings(results);
      if (results.length === 0) {
        setCancelStatus({ success: false, message: "No active bookings found for this phone number." });
      }
    } catch (err) {
      setCancelStatus({ success: false, message: err.message || "Lookup failed. Please verify phone number." });
    } finally {
      setLookupLoading(false);
    }
  };

  const handleCancelOne = async (apptId) => {
    try {
      await salonApi.cancelBooking(apptId, {
        customer_phone: cancelPhone,
        reason: "Customer requested cancellation via portal"
      });
      // Refresh lookup
      const results = await salonApi.lookupBookings(cancelPhone);
      setFoundBookings(results);
      setCancelStatus({ success: true, message: "Appointment cancelled successfully." });
    } catch (err) {
      setCancelStatus({ success: false, message: err.message || "Cannot cancel appointment (must be at least 2 hours before)." });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#D98B73]/30 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-[#FAF5EE] border-b border-[#D98B73]/20 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 rounded-full bg-[#D98B73] flex items-center justify-center text-white">
              <Calendar className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#292D28]">
                Appointment Desk
              </h3>
              <p className="text-[11px] text-[#6F8065] font-semibold">
                PostgreSQL Real-Time Database • Asia/Kolkata (IST)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white hover:bg-stone-100 text-[#292D28] flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-[#F8EBDD] bg-[#FAF5EE]/50">
          <button
            onClick={() => { setActiveTab('book'); setSubmittedBooking(null); }}
            className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'book'
                ? 'border-[#D98B73] text-[#D98B73] bg-white'
                : 'border-transparent text-[#292D28]/60 hover:text-[#292D28]'
            }`}
          >
            Book New Appointment
          </button>
          <button
            onClick={() => { setActiveTab('manage'); setCancelStatus(null); }}
            className={`flex-1 py-3 text-xs font-bold transition-all border-b-2 ${
              activeTab === 'manage'
                ? 'border-[#D98B73] text-[#D98B73] bg-white'
                : 'border-transparent text-[#292D28]/60 hover:text-[#292D28]'
            }`}
          >
            Lookup & Cancel Booking
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto">
          {activeTab === 'book' ? (
            submittedBooking ? (
              /* Success Confirmation View */
              <div className="text-center py-6 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Appointment Confirmed & Saved in PostgreSQL
                  </span>
                  <h4 className="font-serif text-2xl font-bold text-[#292D28] mt-1">
                    Booking #{submittedBooking.reference}
                  </h4>
                  <p className="text-xs text-[#292D28]/70 mt-1">
                    Guaranteed 30-minute slot saved in Asia/Kolkata timezone.
                  </p>
                </div>

                <div className="bg-[#FAF5EE] rounded-2xl p-5 border border-[#D98B73]/20 text-left text-xs space-y-2 max-w-sm mx-auto">
                  <div className="flex justify-between">
                    <span className="text-[#292D28]/60">Customer Name:</span>
                    <span className="font-bold text-[#292D28]">{submittedBooking.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#292D28]/60">Stylist:</span>
                    <span className="font-bold text-[#D98B73]">{submittedBooking.stylist}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#292D28]/60">Service:</span>
                    <span className="font-bold text-[#292D28]">{submittedBooking.service} ({submittedBooking.price})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#292D28]/60">Date & Time:</span>
                    <span className="font-bold text-[#6F8065]">{submittedBooking.timeDisplay}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#292D28]/60">Cancellation:</span>
                    <span className="text-emerald-700 font-medium">Free up to 2 hours before</span>
                  </div>
                </div>

                <button
                  onClick={() => setSubmittedBooking(null)}
                  className="px-6 py-2.5 rounded-full bg-[#292D28] text-white text-xs font-bold hover:bg-[#D98B73] transition-all"
                >
                  Book Another Appointment
                </button>
              </div>
            ) : (
              /* Booking Form */
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                
                {submitError && (
                  <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start space-x-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{submitError}</span>
                  </div>
                )}

                {/* 1. Select Stylist */}
                <div>
                  <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1.5">
                    1. Select Resident Stylist
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {STYLISTS.map((stylist) => (
                      <button
                        type="button"
                        key={stylist.id}
                        onClick={() => {
                          setSelectedStylistId(stylist.id);
                          const matching = SERVICES.find(s => s.stylist === stylist.name);
                          if (matching) setSelectedServiceId(matching.id);
                        }}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          selectedStylistId === stylist.id
                            ? 'border-[#D98B73] bg-[#FAF5EE] ring-2 ring-[#D98B73]/20'
                            : 'border-stone-200 hover:border-[#D98B73]/50'
                        }`}
                      >
                        <p className="font-serif text-xs font-bold text-[#292D28]">{stylist.name.split(' ')[0]}</p>
                        <p className="text-[10px] text-[#6F8065] font-medium leading-tight mt-0.5">{stylist.hours}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 2. Select Service */}
                <div>
                  <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1.5">
                    2. Select Service (Performed by {currentStylist.name.split(' ')[0]})
                  </label>
                  <select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs font-medium text-[#292D28] focus:outline-none focus:border-[#D98B73]"
                  >
                    {availableServices.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name} — {svc.price} ({svc.duration})
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Date & Available Slots */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1.5">
                      3. Date (Mon–Sat only)
                    </label>
                    <input
                      type="date"
                      required
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs text-[#292D28] focus:outline-none focus:border-[#D98B73]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1.5">
                      4. Live Available Slots {loadingSlots && "(Checking DB...)"}
                    </label>
                    <select
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      required
                      disabled={loadingSlots || availableSlots.length === 0}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs font-medium text-[#292D28] focus:outline-none focus:border-[#D98B73] disabled:bg-stone-100"
                    >
                      {availableSlots.length === 0 ? (
                        <option value="">No available slots on this day</option>
                      ) : (
                        availableSlots.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>

                {/* 4. Customer Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1.5">
                      Your Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Priya Sharma"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs text-[#292D28] focus:outline-none focus:border-[#D98B73]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#292D28] uppercase tracking-wider mb-1.5">
                      Mobile Number
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs text-[#292D28] focus:outline-none focus:border-[#D98B73]"
                    />
                  </div>
                </div>

                <div className="pt-3">
                  <button
                    type="submit"
                    disabled={isSubmitting || availableSlots.length === 0}
                    className="w-full py-3.5 rounded-xl bg-[#D98B73] hover:bg-[#BD6F57] disabled:bg-stone-300 text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Saving to PostgreSQL...</span>
                      </>
                    ) : (
                      <span>Confirm & Save Booking</span>
                    )}
                  </button>
                  <p className="text-[11px] text-center text-[#292D28]/60 mt-2">
                    ⚡ Free cancellation available up to 2 hours prior to your slot.
                  </p>
                </div>

              </form>
            )
          ) : (
            /* Manage / Lookup / Cancel View */
            <div className="space-y-4 py-2">
              <div>
                <h4 className="font-serif text-base font-bold text-[#292D28]">
                  Lookup or Cancel Your Booking
                </h4>
                <p className="text-xs text-[#292D28]/70 mt-1">
                  Enter your registered phone number to view your bookings or cancel up to 2 hours before the start time.
                </p>
              </div>

              <form onSubmit={handleLookup} className="flex gap-2">
                <input
                  type="tel"
                  required
                  placeholder="+91 98765 43210"
                  value={cancelPhone}
                  onChange={(e) => setCancelPhone(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs text-[#292D28] focus:outline-none focus:border-[#D98B73]"
                />
                <button
                  type="submit"
                  disabled={lookupLoading}
                  className="px-5 py-2.5 rounded-xl bg-[#292D28] hover:bg-[#D98B73] text-white text-xs font-bold transition-all flex items-center space-x-1.5"
                >
                  {lookupLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <span>Search</span>}
                </button>
              </form>

              {cancelStatus && (
                <div className={`p-3.5 rounded-xl text-xs ${
                  cancelStatus.success 
                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-800' 
                    : 'bg-red-50 border border-red-200 text-red-800'
                }`}>
                  {cancelStatus.message}
                </div>
              )}

              {foundBookings.length > 0 && (
                <div className="space-y-3 pt-2">
                  <span className="text-[11px] font-bold text-[#292D28]/70 uppercase tracking-wider block">
                    Your Bookings:
                  </span>
                  {foundBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-4 rounded-2xl bg-[#FAF5EE] border border-[#D98B73]/20 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-[#292D28]">#{b.reference}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            b.status === 'CONFIRMED' || b.status === 'RESCHEDULED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-stone-200 text-stone-600'
                          }`}>
                            {b.status}
                          </span>
                        </div>
                        <p className="font-serif font-bold text-sm text-[#292D28] mt-1">{b.service_name}</p>
                        <p className="text-[#292D28]/70">{b.stylist_name} • {b.start_time_ist}</p>
                      </div>

                      {b.status !== 'CANCELLED' && (
                        <button
                          onClick={() => handleCancelOne(b.id)}
                          className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all flex-shrink-0"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
