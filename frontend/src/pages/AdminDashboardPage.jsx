import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, Calendar, Clock, CheckCircle2, XCircle, AlertCircle, 
  TrendingUp, Scissors, Mic, ShieldCheck, Filter, Search, ChevronRight,
  Sparkles, RefreshCw, Eye
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { STYLISTS, SERVICES, SALON_INFO } from '../data/salonData';
import { salonApi } from '../services/api';

export default function AdminDashboardPage() {
  const [activeAdminTab, setActiveAdminTab] = useState('appointments'); // 'appointments' | 'stylists' | 'analytics'
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [dashboardStats, setDashboardStats] = useState(null);

  // Real-time salon appointments data
  const [appointments, setAppointments] = useState([]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [statsData, aptsData] = await Promise.all([
        salonApi.getAdminStats(),
        salonApi.getAdminAppointments()
      ]);

      if (statsData) {
        setDashboardStats(statsData);
      }

      if (Array.isArray(aptsData) && aptsData.length > 0) {
        const mapped = aptsData.map(a => ({
          id: a.id,
          customer: a.customer_name,
          phone: a.customer_phone,
          service: a.service_name || a.service_id,
          stylist: a.stylist_name || a.stylist_id,
          date: a.appointment_date,
          time: a.appointment_time,
          status: a.status.charAt(0).toUpperCase() + a.status.slice(1),
          channel: a.channel || 'Website',
          revenue: a.price_charged || '₹600'
        }));
        setAppointments(mapped);
      }
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalRevenue = appointments
    .filter(a => a.status.toLowerCase() !== 'cancelled')
    .reduce((sum, a) => {
      const num = parseInt(a.revenue.replace(/[^0-9]/g, '')) || 0;
      return sum + num;
    }, 0);

  const stats = [
    { 
      label: "Total Reservations", 
      value: dashboardStats ? String(dashboardStats.total_appointments) : String(appointments.length), 
      change: "Live DB count", 
      icon: Calendar, 
      color: "text-[#D98B73]" 
    },
    { 
      label: "Booked via Tara AI", 
      value: dashboardStats ? dashboardStats.tara_ratio : "0%", 
      change: `${dashboardStats?.tara_voice_bookings || 0} voice calls`, 
      icon: Mic, 
      color: "text-[#6F8065]" 
    },
    { 
      label: "Active Stylists On Duty", 
      value: String(dashboardStats?.total_stylists || STYLISTS.length), 
      change: "Indiranagar Sanctuary", 
      icon: Users, 
      color: "text-[#292D28]" 
    },
    { 
      label: "Active Bookings Value", 
      value: `₹${totalRevenue.toLocaleString()}`, 
      change: "Persistent records", 
      icon: TrendingUp, 
      color: "text-[#D98B73]" 
    },
  ];

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await salonApi.updateAppointmentStatus(id, newStatus.toLowerCase());
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: newStatus } : a));
      const updatedStats = await salonApi.getAdminStats();
      if (updatedStats) setDashboardStats(updatedStats);
    } catch (err) {
      alert(err.message || 'Failed to update appointment status.');
    }
  };

  const filteredAppointments = appointments.filter(apt => {
    const matchesFilter = statusFilter === 'All' || apt.status.toLowerCase() === statusFilter.toLowerCase();
    const matchesSearch = apt.customer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          apt.phone.includes(searchQuery) ||
                          apt.service.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          apt.stylist.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="bg-[#FAF5EE] min-h-screen pb-24">
      
      <PageHeader
        title="Salon Administration & Command Center"
        subtitle="Manage daily bookings, monitor stylist availability schedules, view Tara Voice receptionist transactions, and avoid scheduling conflicts."
        breadcrumb="Admin Portal"
        badge="Manager Console"
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* TOP STATS ROW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={i}
                className="bg-white p-6 rounded-3xl shadow-sm border border-[#D98B73]/20 flex items-center justify-between"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#292D28]/60">
                    {stat.label}
                  </p>
                  <h3 className="font-serif text-2xl font-bold text-[#292D28] mt-1">
                    {stat.value}
                  </h3>
                  <span className="text-[10px] font-medium text-[#6F8065] mt-0.5 block">
                    {stat.change}
                  </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-[#FAF5EE] border border-[#D98B73]/20 flex items-center justify-center flex-shrink-0">
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* ADMIN TABS */}
        <div className="flex items-center gap-2 mb-6 border-b border-[#D98B73]/20 pb-3">
          <button
            onClick={() => setActiveAdminTab('appointments')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeAdminTab === 'appointments'
                ? 'bg-[#292D28] text-white shadow-md'
                : 'bg-white text-[#292D28]/70 hover:bg-[#FAF5EE] border border-[#D98B73]/20'
            }`}
          >
            All Appointments ({appointments.length})
          </button>

          <button
            onClick={() => setActiveAdminTab('stylists')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeAdminTab === 'stylists'
                ? 'bg-[#292D28] text-white shadow-md'
                : 'bg-white text-[#292D28]/70 hover:bg-[#FAF5EE] border border-[#D98B73]/20'
            }`}
          >
            Stylist Roster & Schedules (3)
          </button>
        </div>

        {/* TAB 1: APPOINTMENTS TABLE */}
        {activeAdminTab === 'appointments' && (
          <div className="bg-white rounded-3xl shadow-sm border border-[#D98B73]/20 overflow-hidden">
            
            {/* Filter & Search Bar */}
            <div className="p-6 bg-[#FAF5EE] border-b border-[#D98B73]/15 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-[#292D28]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search customer, phone, or service..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#D98B73]/30 bg-white text-xs text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <span className="text-xs text-[#292D28]/60 font-semibold">Status:</span>
                {['All', 'Confirmed', 'Completed', 'Cancelled'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      statusFilter === st
                        ? 'bg-[#D98B73] text-white'
                        : 'bg-white text-[#292D28]/70 hover:bg-[#F8EBDD] border border-[#D98B73]/20'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-[#292D28]">
                <thead className="bg-[#FAF5EE] text-[#292D28]/70 uppercase tracking-wider font-semibold border-b border-[#D98B73]/15">
                  <tr>
                    <th className="px-6 py-3.5">Ref / Channel</th>
                    <th className="px-6 py-3.5">Guest Info</th>
                    <th className="px-6 py-3.5">Service & Price</th>
                    <th className="px-6 py-3.5">Stylist</th>
                    <th className="px-6 py-3.5">Slot (IST)</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F8EBDD]">
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-[#FAF5EE]/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-[#292D28] block">{apt.id}</span>
                        <span className={`inline-flex items-center gap-1 text-[10px] font-semibold mt-0.5 ${
                          apt.channel.includes('Tara') ? 'text-[#6F8065]' : 'text-[#D98B73]'
                        }`}>
                          {apt.channel.includes('Tara') && <Mic className="w-3 h-3" />}
                          {apt.channel}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <strong className="text-sm text-[#292D28] block">{apt.customer}</strong>
                        <span className="text-[#292D28]/60">{apt.phone}</span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-semibold block">{apt.service}</span>
                        <span className="font-serif font-bold text-[#D98B73]">{apt.revenue}</span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 rounded-md bg-[#FAF5EE] border border-[#D98B73]/20 font-medium">
                          {apt.stylist}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <span className="font-medium block">{apt.date}</span>
                        <span className="font-bold text-[#D98B73]">{apt.time}</span>
                      </td>

                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          apt.status === 'Confirmed'
                            ? 'bg-[#6F8065]/15 text-[#6F8065]'
                            : apt.status === 'Completed'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}>
                          {apt.status}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right space-x-1">
                        {apt.status === 'Confirmed' ? (
                          <>
                            <button
                              onClick={() => handleUpdateStatus(apt.id, 'Completed')}
                              className="px-2.5 py-1 rounded-lg bg-[#6F8065] text-white text-[11px] font-semibold hover:bg-[#52614B]"
                              title="Mark as completed"
                            >
                              Complete
                            </button>
                            <button
                              onClick={() => handleUpdateStatus(apt.id, 'Cancelled')}
                              className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 text-[11px] font-semibold border border-rose-200"
                              title="Cancel appointment"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={() => handleUpdateStatus(apt.id, 'Confirmed')}
                            className="px-2.5 py-1 rounded-lg bg-[#FAF5EE] text-[#292D28] hover:bg-[#F8EBDD] text-[11px] font-semibold border border-[#D98B73]/20"
                          >
                            Re-open
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* TAB 2: STYLIST ROSTER & SCHEDULES */}
        {activeAdminTab === 'stylists' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STYLISTS.map((st) => (
              <div
                key={st.id}
                className="bg-white rounded-3xl p-6 shadow-sm border border-[#D98B73]/20 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <img
                      src={st.image}
                      alt={st.name}
                      className="w-14 h-14 rounded-full object-cover border-2 border-[#D98B73]/30 shadow"
                    />
                    <div>
                      <h4 className="font-serif text-lg font-bold text-[#292D28]">{st.name}</h4>
                      <p className="text-[11px] text-[#6F8065] font-semibold">{st.role}</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs text-[#292D28]/80 p-4 rounded-2xl bg-[#FAF5EE] border border-[#D98B73]/15 mb-4">
                    <div>
                      <span className="text-[#6F8065] font-semibold block text-[10px] uppercase">Assigned Schedule</span>
                      <strong>{st.scheduleDays}</strong>
                    </div>
                    <div>
                      <span className="text-[#6F8065] font-semibold block text-[10px] uppercase">Working Hours</span>
                      <strong>{st.scheduleHours}</strong> (Database Strict)
                    </div>
                    <div>
                      <span className="text-[#6F8065] font-semibold block text-[10px] uppercase">Allowed Services</span>
                      <span>{st.specialties.join(", ")}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F8EBDD] flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#6F8065] font-semibold">
                    <span className="w-2 h-2 rounded-full bg-[#6F8065]"></span>
                    Schedule Active
                  </span>
                  <span className="text-[#292D28]/60 text-[11px]">30-min slots</span>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
