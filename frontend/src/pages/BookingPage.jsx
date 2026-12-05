import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Calendar, Clock, User, Phone, CheckCircle2, AlertCircle, 
  Sparkles, ArrowRight, ShieldAlert, Info, Scissors 
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { SERVICES, STYLISTS, SALON_INFO } from '../data/salonData';
import { salonApi } from '../services/api';

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const preselectedServiceId = searchParams.get('service') || SERVICES[0].id;
  const preselectedStylistId = searchParams.get('stylist') || '';

  const [selectedServiceId, setSelectedServiceId] = useState(preselectedServiceId);
  const [selectedStylistId, setSelectedStylistId] = useState(preselectedStylistId);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerNotes, setCustomerNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionFeedback, setSubmissionFeedback] = useState(null);

  // Set default tomorrow date (if tomorrow is Sunday, advance to Monday)
  useEffect(() => {
    const today = new Date();
    const target = new Date(today);
    target.setDate(today.getDate() + 1);
    if (target.getDay() === 0) {
      target.setDate(target.getDate() + 1); // skip Sunday
    }
    const isoDate = target.toISOString().split('T')[0];
    setSelectedDate(isoDate);
  }, []);

  // Sync stylist when service changes
  const activeService = SERVICES.find(s => s.id === selectedServiceId) || SERVICES[0];
  
  // Find compatible stylist for selected service
  const compatibleStylists = STYLISTS.filter(s => s.serviceIds.includes(activeService.id));

  useEffect(() => {
    if (compatibleStylists.length > 0) {
      // If current selected stylist is not compatible with service, switch to compatible one
      if (!compatibleStylists.some(s => s.id === selectedStylistId)) {
        setSelectedStylistId(compatibleStylists[0].id);
      }
    }
  }, [selectedServiceId]);

  const activeStylist = STYLISTS.find(s => s.id === selectedStylistId) || compatibleStylists[0] || STYLISTS[0];

  const [availableSlots, setAvailableSlots] = useState([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  useEffect(() => {
    if (!selectedDate || !activeStylist?.id) {
      setAvailableSlots([]);
      return;
    }
    let isCurrent = true;
    setIsLoadingSlots(true);
    salonApi.getStylistAvailability(activeStylist.id, selectedDate)
      .then(slots => {
        if (isCurrent) {
          setAvailableSlots(slots);
          setIsLoadingSlots(false);
          if (selectedSlot && !slots.includes(selectedSlot)) {
            setSelectedSlot('');
          }
        }
      })
      .catch(() => {
        if (isCurrent) {
          setAvailableSlots(salonApi.getAvailableSlotsForDate(activeStylist.id, selectedDate));
          setIsLoadingSlots(false);
        }
      });
    return () => { isCurrent = false; };
  }, [activeStylist?.id, selectedDate]);

  const isSunday = selectedDate ? new Date(selectedDate + 'T00:00:00').getDay() === 0 : false;

  const handleBookingSubmit = (e) => {
    e.preventDefault();

    if (!selectedDate || !selectedSlot || !customerName.trim() || !customerPhone.trim()) {
      setSubmissionFeedback({
        type: 'error',
        message: 'Please complete all required fields: service, stylist, date, slot, name, and phone.'
      });
      return;
    }

    if (customerPhone.trim().length < 10) {
      setSubmissionFeedback({
        type: 'error',
        message: 'Please enter a valid 10-digit Indian phone number.'
      });
      return;
    }

    setIsSubmitting(true);
    setSubmissionFeedback(null);

    // Call real backend API with graceful offline fallback
    salonApi.createAppointment({
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      customer_notes: customerNotes.trim() || undefined,
      service_id: activeService.id,
      stylist_id: activeStylist.id,
      appointment_date: selectedDate,
      appointment_time: selectedSlot,
      channel: "Website"
    }).then((createdApt) => {
      setIsSubmitting(false);
      setSubmissionFeedback({
        type: 'confirmed',
        bookingId: createdApt.id,
        bookingDetails: {
          service: activeService.name,
          price: activeService.priceDisplay,
          stylist: activeStylist.name,
          date: selectedDate,
          time: selectedSlot,
          customerName,
          customerPhone
        }
      });
    }).catch((err) => {
      setIsSubmitting(false);
      // If backend was offline or rejected
      setSubmissionFeedback({
        type: 'error',
        message: err.message || 'Booking submission failed. Please check your slot or network connection.'
      });
    });
  };

  return (
    <div className="bg-[#FAF5EE] min-h-screen pb-24">
      
      <PageHeader
        title="Bespoke Appointment Booking"
        subtitle="Reserve your dedicated 30-minute personal styling session. Our backend ensures zero double-booking and strict stylist availability."
        breadcrumb="Book Appointment"
        badge="Direct Booking Engine"
      />

      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Stage 2 Notice */}
        <div className="mb-8 p-4 rounded-2xl bg-[#F8EBDD] border border-[#D98B73]/30 flex items-start gap-3 shadow-sm">
          <Info className="w-5 h-5 text-[#D98B73] mt-0.5 flex-shrink-0" />
          <div className="text-xs text-[#292D28]/80 leading-relaxed">
            <strong className="text-[#292D28] font-semibold">Stage 2 Validation Mode:</strong> Full client-side slot generation and business rule enforcement (Sunday lockout, stylist hours, service compatibility) are live. In Stage 4 & 5, this form will link directly to FastAPI and persistent SQLite storage.
          </div>
        </div>

        <form onSubmit={handleBookingSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT: STEP-BY-STEP FORM (Col 7) */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* STEP 1: SELECT SERVICE */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#D98B73]/20">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-7 h-7 rounded-full bg-[#D98B73] text-white flex items-center justify-center text-xs font-bold">
                    1
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#292D28]">
                    Select Your Service
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SERVICES.map((srv) => (
                    <label
                      key={srv.id}
                      className={`flex flex-col p-3.5 rounded-2xl border cursor-pointer transition-all ${
                        selectedServiceId === srv.id
                          ? 'border-[#D98B73] bg-[#F8EBDD]/60 ring-2 ring-[#D98B73]/30 shadow-sm'
                          : 'border-[#F8EBDD] hover:border-[#D98B73]/40 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        name="service"
                        value={srv.id}
                        checked={selectedServiceId === srv.id}
                        onChange={() => {
                          setSelectedServiceId(srv.id);
                          setSelectedSlot('');
                        }}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#292D28]">{srv.name}</span>
                        <span className="text-xs font-serif font-bold text-[#D98B73]">{srv.priceDisplay}</span>
                      </div>
                      <span className="text-[11px] text-[#292D28]/60">{srv.duration} • By {srv.stylistName}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* STEP 2: SELECT STYLIST */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#D98B73]/20">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-7 h-7 rounded-full bg-[#6F8065] text-white flex items-center justify-center text-xs font-bold">
                    2
                  </span>
                  <div>
                    <h3 className="font-serif text-lg font-bold text-[#292D28]">
                      Stylist Assigned
                    </h3>
                    <p className="text-[11px] text-[#6F8065]">
                      Filtered by service expertise ({activeService.name})
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {compatibleStylists.map((st) => (
                    <div
                      key={st.id}
                      onClick={() => {
                        setSelectedStylistId(st.id);
                        setSelectedSlot('');
                      }}
                      className={`p-4 rounded-2xl border flex items-center gap-4 cursor-pointer transition-all ${
                        selectedStylistId === st.id
                          ? 'border-[#6F8065] bg-[#6F8065]/10 ring-2 ring-[#6F8065]/30'
                          : 'border-[#F8EBDD] hover:border-[#6F8065]/40 bg-white'
                      }`}
                    >
                      <img
                        src={st.image}
                        alt={st.name}
                        className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-[#292D28]">{st.name}</h4>
                        <p className="text-[11px] text-[#6F8065] font-semibold">{st.scheduleDays}</p>
                        <p className="text-[10px] text-[#292D28]/60">{st.scheduleHours}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* STEP 3: DATE & TIME SLOT */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#D98B73]/20">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-7 h-7 rounded-full bg-[#292D28] text-white flex items-center justify-center text-xs font-bold">
                    3
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#292D28]">
                    Choose Date & Available Slot
                  </h3>
                </div>

                <div className="mb-6">
                  <label className="block text-xs font-semibold text-[#292D28] mb-2 uppercase tracking-wider">
                    Appointment Date (Asia/Kolkata)
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedSlot('');
                    }}
                    className="w-full sm:w-64 px-4 py-2.5 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                  />
                </div>

                {/* Slots display */}
                {isSunday ? (
                  <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>Sunrise Salon is closed on Sundays. Please select a date from Monday to Saturday.</span>
                  </div>
                ) : availableSlots.length === 0 ? (
                  <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>
                      {activeStylist.name} is not on duty on this day. Available days: <strong>{activeStylist.scheduleDays}</strong>.
                    </span>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-[#292D28] mb-3 uppercase tracking-wider">
                      Available 30-Minute Slots with {activeStylist.name.split(' ')[0]} ({availableSlots.length} available)
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {availableSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all ${
                            selectedSlot === slot
                              ? 'bg-[#D98B73] text-white border-[#D98B73] shadow-md scale-105'
                              : 'bg-[#FAF5EE] text-[#292D28] border-[#D98B73]/20 hover:bg-[#F8EBDD]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* STEP 4: GUEST DETAILS */}
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#D98B73]/20">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-7 h-7 rounded-full bg-[#D98B73] text-white flex items-center justify-center text-xs font-bold">
                    4
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#292D28]">
                    Guest Details
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#292D28] mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Priya Sharma"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#292D28] mb-1">
                      Phone Number (for SMS & confirmation) *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-semibold text-[#292D28] mb-1">
                    Special Styling Requests / Hair Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g., Sensitive scalp, prefer ammonia-free organic wash..."
                    value={customerNotes}
                    onChange={(e) => setCustomerNotes(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                  />
                </div>
              </div>

            </div>

            {/* RIGHT: SUMMARY CARD & SUBMISSION (Col 5) */}
            <div className="lg:col-span-5 sticky top-28 space-y-6">
              
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#D98B73]/20">
                <h3 className="font-serif text-xl font-bold text-[#292D28] mb-4 pb-3 border-b border-[#F8EBDD]">
                  Booking Summary
                </h3>

                <div className="space-y-4 text-xs text-[#292D28]/80">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6F8065] font-semibold">Service:</span>
                    <strong className="text-sm text-[#292D28]">{activeService.name}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6F8065] font-semibold">Estimated Price:</span>
                    <strong className="text-base font-serif text-[#D98B73]">{activeService.priceDisplay}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6F8065] font-semibold">Dedicated Stylist:</span>
                    <span className="font-medium text-[#292D28]">{activeStylist.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6F8065] font-semibold">Date:</span>
                    <span className="font-medium text-[#292D28]">{selectedDate || 'Not selected'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6F8065] font-semibold">Time Slot:</span>
                    <span className="font-bold text-[#D98B73]">{selectedSlot || 'Not selected'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6F8065] font-semibold">Duration:</span>
                    <span>30 Minutes</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#6F8065] font-semibold">Location:</span>
                    <span>12 Lake Rd, Indiranagar</span>
                  </div>
                </div>

                {/* Cancellation & Policy Notice */}
                <div className="mt-6 p-3.5 rounded-xl bg-[#FAF5EE] border border-[#D98B73]/20 text-[11px] text-[#292D28]/70 leading-relaxed">
                  • Cancellation requires at least <strong>2 hours' advance notice</strong>.<br />
                  • Payment methods accepted at the salon: <strong>UPI, Cash, or Card</strong>.
                </div>

                {/* Submission Error Alert */}
                {submissionFeedback?.type === 'error' && (
                  <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{submissionFeedback.message}</span>
                  </div>
                )}

                {/* Submit CTA */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-6 w-full py-3.5 rounded-full bg-[#D98B73] text-white text-sm font-semibold tracking-wide hover:bg-[#B86851] shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Sparkles className="w-4 h-4 animate-spin" />
                      <span>Validating Appointment...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm & Reserve Appointment</span>
                    </>
                  )}
                </button>

                <p className="mt-3 text-[11px] text-center text-[#292D28]/60">
                  Or prefer voice? <Link to="/voice-receptionist" className="text-[#D98B73] underline font-semibold">Book via Tara AI</Link>
                </p>
              </div>

            </div>

          </div>
        </form>

        {/* Booking Confirmation Modal */}
        {(submissionFeedback?.type === 'confirmed' || submissionFeedback?.type === 'stage2_preview') && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-[#D98B73]/30 animate-fadeIn">
              <div className="w-12 h-12 rounded-full bg-[#6F8065]/15 text-[#6F8065] flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <h3 className="font-serif text-2xl font-bold text-center text-[#292D28] mb-1">
                {submissionFeedback?.type === 'confirmed' ? "Appointment Confirmed!" : "Booking Request Validated"}
              </h3>
              <p className="text-xs text-center text-[#6F8065] font-semibold uppercase tracking-wider mb-6">
                {submissionFeedback?.bookingId ? `Booking ID: ${submissionFeedback.bookingId}` : "Validation Verified"}
              </p>

              <div className="p-4 rounded-2xl bg-[#FAF5EE] space-y-2 text-xs text-[#292D28]/80 mb-6 border border-[#D98B73]/20">
                {submissionFeedback?.bookingId && (
                  <div className="flex justify-between border-b border-[#D98B73]/20 pb-2 mb-2 font-mono font-bold text-[#D98B73]">
                    <span>Reference ID:</span>
                    <span>{submissionFeedback.bookingId}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Guest:</span>
                  <strong className="text-[#292D28]">{submissionFeedback.bookingDetails.customerName}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Phone:</span>
                  <strong className="text-[#292D28]">{submissionFeedback.bookingDetails.customerPhone}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Service:</span>
                  <strong className="text-[#292D28]">{submissionFeedback.bookingDetails.service}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Stylist:</span>
                  <strong className="text-[#292D28]">{submissionFeedback.bookingDetails.stylist}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Date & Slot:</span>
                  <strong className="text-[#D98B73]">
                    {submissionFeedback.bookingDetails.date} at {submissionFeedback.bookingDetails.time}
                  </strong>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8EBDD] border border-[#D98B73]/30 text-xs text-[#292D28]/75 mb-6 leading-relaxed">
                <strong className="text-[#292D28] font-semibold">Salon Notice:</strong> Please arrive 5 minutes before your scheduled appointment at 12 Lake Road, Indiranagar. Payments (UPI, Card, Cash) are collected at the salon.
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSubmissionFeedback(null)}
                  className="w-full py-2.5 rounded-xl bg-[#D98B73] text-white text-xs font-semibold hover:bg-[#B86851] transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
