import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Calendar, Clock, User, Phone, Search, AlertCircle, CheckCircle2, 
  XCircle, RotateCcw, Sparkles, Scissors, Info, Loader2 
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { SALON_INFO } from '../data/salonData';
import { salonApi } from '../services/api';

export default function MyAppointmentsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming'); // 'upcoming' | 'history'

  // Appointments state populated via real backend lookup
  const [appointments, setAppointments] = useState([]);
  const [searchFeedback, setSearchFeedback] = useState(null);

  const [modalAction, setModalAction] = useState(null); // { type: 'cancel' | 'reschedule', appointment }
  const [modalError, setModalError] = useState(null);
  const [isModalSubmitting, setIsModalSubmitting] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleSlot, setRescheduleSlot] = useState('');
  const [rescheduleAvailableSlots, setRescheduleAvailableSlots] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    setSearchFeedback(null);
    setHasSearched(true);

    try {
      const results = await salonApi.lookupAppointment(searchQuery.trim());
      if (Array.isArray(results) && results.length > 0) {
        const mapped = results.map(apt => ({
          id: apt.id,
          customerName: apt.customer_name,
          customerPhone: apt.customer_phone,
          service: apt.service_name || apt.service_id,
          stylist: apt.stylist_name || apt.stylist_id,
          date: apt.appointment_date,
          time: apt.appointment_time,
          duration: `${apt.duration_mins} mins`,
          price: apt.price_charged,
          status: apt.status,
          bookedVia: apt.channel || 'Website',
          cancellationReason: apt.cancellation_reason
        }));
        setAppointments(mapped);
      } else {
        setAppointments([]);
        setSearchFeedback({ type: 'empty', message: `No reservations found for "${searchQuery}". Please check your booking reference code or phone number.` });
      }
    } catch (err) {
      setAppointments([]);
      setSearchFeedback({ type: 'error', message: err.message || 'Failed to look up appointment.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenCancelModal = (apt) => {
    setModalAction({ type: 'cancel', appointment: apt });
    setModalError(null);
    setCancelReason('');
  };

  const handleOpenRescheduleModal = (apt) => {
    setModalAction({ type: 'reschedule', appointment: apt });
    setModalError(null);
    setRescheduleDate(apt.date);
    setRescheduleSlot('');
    // Load slots for that date and stylist
    salonApi.getStylistAvailability(apt.stylist.toLowerCase().replace(/\s+/g, '-'), apt.date)
      .then(slots => setRescheduleAvailableSlots(slots))
      .catch(() => setRescheduleAvailableSlots([]));
  };

  const handleDateChangeInReschedule = (newDate) => {
    setRescheduleDate(newDate);
    setRescheduleSlot('');
    if (modalAction?.appointment) {
      const stylistId = modalAction.appointment.stylist.toLowerCase().replace(/\s+/g, '-');
      salonApi.getStylistAvailability(stylistId, newDate)
        .then(slots => setRescheduleAvailableSlots(slots))
        .catch(() => setRescheduleAvailableSlots([]));
    }
  };

  const handleCancelConfirm = async () => {
    if (!modalAction?.appointment) return;
    setIsModalSubmitting(true);
    setModalError(null);

    try {
      await salonApi.cancelAppointment(modalAction.appointment.id, cancelReason);
      setAppointments(prev => prev.map(apt => 
        apt.id === modalAction.appointment.id 
          ? { ...apt, status: 'cancelled', cancellationReason: cancelReason || 'Customer requested cancellation' } 
          : apt
      ));
      setModalAction(null);
      setCancelReason('');
    } catch (err) {
      setModalError(err.message || 'Cancellation failed.');
    } finally {
      setIsModalSubmitting(false);
    }
  };

  const handleRescheduleConfirm = async () => {
    if (!modalAction?.appointment || !rescheduleDate || !rescheduleSlot) return;
    setIsModalSubmitting(true);
    setModalError(null);

    try {
      await salonApi.rescheduleAppointment(modalAction.appointment.id, rescheduleDate, rescheduleSlot);
      setAppointments(prev => prev.map(apt => 
        apt.id === modalAction.appointment.id 
          ? { ...apt, status: 'rescheduled', date: rescheduleDate, time: rescheduleSlot } 
          : apt
      ));
      setModalAction(null);
      setRescheduleDate('');
      setRescheduleSlot('');
    } catch (err) {
      setModalError(err.message || 'Rescheduling failed.');
    } finally {
      setIsModalSubmitting(false);
    }
  };

  const displayedAppointments = appointments.filter(apt => {
    if (activeTab === 'upcoming') {
      return apt.status === 'confirmed' || apt.status === 'rescheduled';
    }
    return apt.status === 'completed' || apt.status === 'cancelled';
  });

  return (
    <div className="bg-[#FAF5EE] min-h-screen pb-24">
      
      <PageHeader
        title="My Appointments & History"
        subtitle="Look up your reservations, check appointment status, or reschedule with your master stylist."
        breadcrumb="My Appointments"
        badge="Self Service Portal"
      />

      <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Lookup Bar */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#D98B73]/20 mb-8">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-[#292D28]/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter your Phone Number (+91...) or Reference Code (e.g. APT-84920)"
                className="w-full pl-12 pr-4 py-3 rounded-full border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] placeholder-[#292D28]/40 focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
              />
            </div>
            <button
              type="submit"
              className="px-8 py-3 rounded-full bg-[#D98B73] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B86851] transition-all shadow"
            >
              Lookup Reservations
            </button>
          </form>

          <p className="mt-2.5 text-[11px] text-[#292D28]/60 pl-2">
            Try searching: <button type="button" onClick={() => { setSearchQuery('98451 22334'); setHasSearched(true); }} className="text-[#D98B73] font-semibold underline">98451 22334</button> or <button type="button" onClick={() => { setSearchQuery('APT-84920'); setHasSearched(true); }} className="text-[#D98B73] font-semibold underline">APT-84920</button>
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-3 mb-6 border-b border-[#D98B73]/20 pb-3">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`pb-2 text-sm font-semibold tracking-wide transition-colors relative ${
              activeTab === 'upcoming'
                ? 'text-[#D98B73]'
                : 'text-[#292D28]/60 hover:text-[#292D28]'
            }`}
          >
            Upcoming Reservations ({appointments.filter(a => a.status === 'confirmed' || a.status === 'rescheduled').length})
            {activeTab === 'upcoming' && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#D98B73] rounded-full" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`pb-2 text-sm font-semibold tracking-wide transition-colors relative ${
              activeTab === 'history'
                ? 'text-[#D98B73]'
                : 'text-[#292D28]/60 hover:text-[#292D28]'
            }`}
          >
            Past History & Cancelled ({appointments.filter(a => a.status === 'completed' || a.status === 'cancelled').length})
            {activeTab === 'history' && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-[#D98B73] rounded-full" />
            )}
          </button>
        </div>

        {/* Appointments List */}
        {displayedAppointments.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-[#D98B73]/20 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#F8EBDD] flex items-center justify-center text-[#D98B73] mx-auto mb-4">
              <Calendar className="w-8 h-8" />
            </div>
            <h3 className="font-serif text-xl font-bold text-[#292D28] mb-2">
              No Appointments Found
            </h3>
            <p className="text-xs text-[#292D28]/70 max-w-sm mx-auto mb-6">
              You do not have any {activeTab === 'upcoming' ? 'upcoming' : 'historical'} appointments recorded under this search query.
            </p>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#D98B73] text-white text-xs font-semibold hover:bg-[#B86851] transition-colors"
            >
              Book an Appointment
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedAppointments.map((apt) => (
              <div
                key={apt.id}
                className="bg-white rounded-3xl p-6 shadow-sm border border-[#D98B73]/20 hover:border-[#D98B73]/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-[#292D28]/70 bg-[#FAF5EE] px-2.5 py-1 rounded-md">
                      {apt.id}
                    </span>

                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        apt.status === 'confirmed'
                          ? 'bg-[#6F8065]/15 text-[#6F8065]'
                          : apt.status === 'rescheduled'
                          ? 'bg-amber-100 text-amber-800'
                          : apt.status === 'completed'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {apt.status}
                    </span>

                    <span className="text-[10px] text-[#292D28]/50">
                      via {apt.bookedVia}
                    </span>
                  </div>

                  <h3 className="font-serif text-xl font-bold text-[#292D28]">
                    {apt.service}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#292D28]/75">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#6F8065]" />
                      Stylist: <strong className="text-[#292D28]">{apt.stylist}</strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#D98B73]" />
                      Date: <strong className="text-[#292D28]">{apt.date}</strong>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#D98B73]" />
                      Time: <strong className="text-[#D98B73]">{apt.time} ({apt.duration})</strong>
                    </span>
                  </div>
                </div>

                {/* Right controls */}
                <div className="flex flex-col sm:flex-row items-end md:items-center gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-[#F8EBDD]">
                  <div className="text-right pr-2">
                    <span className="text-[10px] uppercase text-[#292D28]/60 block font-semibold">Total Price</span>
                    <span className="font-serif text-lg font-bold text-[#D98B73]">{apt.price}</span>
                  </div>

                  {activeTab === 'upcoming' && (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleOpenRescheduleModal(apt)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FAF5EE] text-[#292D28] hover:bg-[#F8EBDD] border border-[#D98B73]/20 transition-colors flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3 h-3 text-[#D98B73]" />
                        Reschedule
                      </button>

                      <button
                        onClick={() => handleOpenCancelModal(apt)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors flex items-center gap-1.5"
                      >
                        <XCircle className="w-3 h-3 text-rose-600" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Cancellation Notice Banner */}
        <div className="mt-8 p-4 rounded-2xl bg-[#F8EBDD] border border-[#D98B73]/30 text-xs text-[#292D28]/80 flex items-start gap-3">
          <Info className="w-4 h-4 text-[#D98B73] mt-0.5 flex-shrink-0" />
          <div>
            <strong>Cancellation Policy:</strong> Sunrise Salon requires at least <strong>2 hours' advance notice</strong> for appointment cancellations so our master stylists can adjust their schedules. Walk-ins are accommodated subject to availability.
          </div>
        </div>

        {/* CANCELLATION MODAL */}
        {modalAction?.type === 'cancel' && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#D98B73]/30 animate-fadeIn">
              <h3 className="font-serif text-xl font-bold text-[#292D28] mb-2">
                Cancel Appointment {modalAction.appointment.id}?
              </h3>
              <p className="text-xs text-[#292D28]/75 mb-4 leading-relaxed">
                Are you sure you want to cancel your session with <strong>{modalAction.appointment.stylist}</strong> on <strong>{modalAction.appointment.date} at {modalAction.appointment.time}</strong>?
              </p>

              {modalError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-xs font-semibold text-[#292D28] mb-1">
                  Reason for Cancellation (Optional)
                </label>
                <textarea
                  rows={2}
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g., Schedule change, unwell..."
                  className="w-full px-3 py-2 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalAction(null)}
                  disabled={isModalSubmitting}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#292D28]/70 hover:bg-[#FAF5EE]"
                >
                  Keep Appointment
                </button>
                <button
                  type="button"
                  disabled={isModalSubmitting}
                  onClick={handleCancelConfirm}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-50 shadow"
                >
                  {isModalSubmitting ? 'Cancelling...' : 'Confirm Cancellation'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* RESCHEDULE MODAL */}
        {modalAction?.type === 'reschedule' && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#D98B73]/30 animate-fadeIn">
              <h3 className="font-serif text-xl font-bold text-[#292D28] mb-2">
                Reschedule {modalAction.appointment.service}
              </h3>
              <p className="text-xs text-[#292D28]/75 mb-4 leading-relaxed">
                Current: <strong>{modalAction.appointment.date} at {modalAction.appointment.time}</strong> with <strong>{modalAction.appointment.stylist}</strong>.
              </p>

              {modalError && (
                <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 flex-shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-xs font-semibold text-[#292D28] mb-1">
                    New Date (Mon - Sat)
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={rescheduleDate}
                    onChange={(e) => handleDateChangeInReschedule(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#292D28] mb-1">
                    New Time Slot
                  </label>
                  <select
                    value={rescheduleSlot}
                    onChange={(e) => setRescheduleSlot(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-xs"
                  >
                    <option value="">Select an available slot...</option>
                    {rescheduleAvailableSlots.length > 0 ? (
                      rescheduleAvailableSlots.map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))
                    ) : (
                      <>
                        <option value="10:00 AM">10:00 AM</option>
                        <option value="10:30 AM">10:30 AM</option>
                        <option value="11:00 AM">11:00 AM</option>
                        <option value="11:30 AM">11:30 AM</option>
                        <option value="12:00 PM">12:00 PM</option>
                        <option value="4:00 PM">4:00 PM</option>
                        <option value="4:30 PM">4:30 PM</option>
                        <option value="5:00 PM">5:00 PM</option>
                      </>
                    )}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={isModalSubmitting}
                  onClick={() => setModalAction(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#292D28]/70 hover:bg-[#FAF5EE]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!rescheduleDate || !rescheduleSlot || isModalSubmitting}
                  onClick={handleRescheduleConfirm}
                  className="px-5 py-2 rounded-xl text-xs font-semibold bg-[#D98B73] text-white hover:bg-[#B86851] disabled:opacity-50 shadow"
                >
                  {isModalSubmitting ? 'Rescheduling...' : 'Confirm Reschedule'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
