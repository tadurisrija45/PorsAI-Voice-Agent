import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, Phone, Mail, Clock, Send, CheckCircle2, 
  MessageSquare, Sparkles, Mic, Navigation 
} from 'lucide-react';
import PageHeader from '../components/PageHeader';
import { SALON_INFO } from '../data/salonData';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Inquiry',
    message: ''
  });

  const [formSubmitted, setFormSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setFormData({ name: '', email: '', phone: '', subject: 'General Inquiry', message: '' });
    }, 4000);
  };

  return (
    <div className="bg-[#FAF5EE] min-h-screen pb-24">
      
      <PageHeader
        title="Visit & Connect with Us"
        subtitle="Located in the heart of Indiranagar. Reach out with questions, arrange special group sessions, or speak with Tara."
        breadcrumb="Contact"
        badge="Connect"
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* LEFT: CONTACT DETAILS & SALON INFO (Col 5) */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D98B73]/20 space-y-6">
              <div>
                <span className="text-xs font-semibold uppercase tracking-widest text-[#D98B73] block mb-1">
                  Location & Directions
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#292D28]">
                  Sunrise Salon Indiranagar
                </h3>
              </div>

              <div className="space-y-4 text-xs text-[#292D28]/80">
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#D98B73]/15">
                  <MapPin className="w-5 h-5 text-[#D98B73] mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-[#292D28] text-sm block mb-0.5">Address:</strong>
                    <p className="leading-relaxed">{SALON_INFO.location}</p>
                    <span className="text-[10px] text-[#6F8065] font-semibold mt-1 block">Near 100ft Road Intersection</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#D98B73]/15">
                  <Phone className="w-5 h-5 text-[#D98B73] mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-[#292D28] text-sm block mb-0.5">Phone Line:</strong>
                    <p>{SALON_INFO.phone}</p>
                    <span className="text-[10px] text-[#292D28]/60">Mon – Sat, 9:00 AM – 8:00 PM</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#D98B73]/15">
                  <Mail className="w-5 h-5 text-[#D98B73] mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-[#292D28] text-sm block mb-0.5">Direct Email:</strong>
                    <p>{SALON_INFO.email}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#FAF5EE] border border-[#D98B73]/15">
                  <Clock className="w-5 h-5 text-[#6F8065] mt-0.5 flex-shrink-0" />
                  <div>
                    <strong className="text-[#292D28] text-sm block mb-0.5">Operational Hours:</strong>
                    <p className="font-medium text-[#292D28]">Monday – Saturday: 9:00 AM – 8:00 PM</p>
                    <p className="text-rose-600 font-semibold mt-0.5">Sunday: Closed</p>
                  </div>
                </div>
              </div>

              {/* Tara AI Voice Card */}
              <div className="p-4 rounded-2xl bg-[#F8EBDD] border border-[#D98B73]/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#6F8065] text-white flex items-center justify-center">
                    <Mic className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-serif text-sm font-bold text-[#292D28]">Talk with Tara</h4>
                    <p className="text-[11px] text-[#292D28]/70">Real-time voice receptionist</p>
                  </div>
                </div>
                <Link
                  to="/voice-receptionist"
                  className="px-3.5 py-1.5 rounded-xl bg-[#6F8065] text-white text-xs font-semibold hover:bg-[#52614B] transition-colors"
                >
                  Start Call
                </Link>
              </div>

            </div>

          </div>

          {/* RIGHT: CONTACT FORM & MAP (Col 7) */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Contact Form */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-[#D98B73]/20">
              <h3 className="font-serif text-xl font-bold text-[#292D28] mb-1">
                Send a Message to the Concierge
              </h3>
              <p className="text-xs text-[#292D28]/70 mb-6">
                Have a question or custom styling inquiry? Leave us a note and our front-desk concierge will respond promptly.
              </p>

              {formSubmitted ? (
                <div className="p-6 rounded-2xl bg-[#FAF5EE] border border-[#6F8065] text-center space-y-2 animate-fadeIn">
                  <div className="w-12 h-12 rounded-full bg-[#6F8065]/20 text-[#6F8065] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="font-serif text-lg font-bold text-[#292D28]">Message Received</h4>
                  <p className="text-xs text-[#292D28]/70">
                    Thank you, {formData.name}. Our concierge team will reach out to {formData.phone || formData.email} shortly.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#292D28] mb-1">
                        Your Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Ramesh Chandra"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#292D28] mb-1">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#292D28] mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@domain.com"
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#292D28] mb-1">
                        Subject
                      </label>
                      <select
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                      >
                        <option>General Inquiry</option>
                        <option>Bridal & Group Styling</option>
                        <option>Hair Colour Consultation</option>
                        <option>Feedback & Experience</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#292D28] mb-1">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="How can our artisans assist you?"
                      className="w-full px-4 py-2.5 rounded-xl border border-[#D98B73]/30 bg-[#FAF5EE] text-sm text-[#292D28] focus:outline-none focus:ring-2 focus:ring-[#D98B73]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#D98B73] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#B86851] shadow transition-colors flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Send Message
                  </button>
                </form>
              )}
            </div>

            {/* Stylized Indiranagar Map Section */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#D98B73]/20">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-[#D98B73]" />
                  <h4 className="font-serif text-sm font-bold text-[#292D28]">Indiranagar Studio Map</h4>
                </div>
                <span className="text-[10px] text-[#6F8065] font-semibold bg-[#6F8065]/10 px-2 py-0.5 rounded">
                  Valet Available
                </span>
              </div>

              {/* Editorial Map Canvas */}
              <div className="h-48 rounded-2xl bg-gradient-to-tr from-[#F8EBDD] via-[#FAF5EE] to-[#EED9C3] relative overflow-hidden flex items-center justify-center border border-[#D98B73]/20">
                <div className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage: 'radial-gradient(#292D28 1px, transparent 1px)',
                    backgroundSize: '16px 16px'
                  }}
                />
                <div className="text-center z-10 p-4 bg-white/90 backdrop-blur-sm rounded-2xl shadow-md border border-[#D98B73]/30 max-w-xs">
                  <MapPin className="w-6 h-6 text-[#D98B73] mx-auto mb-1 animate-bounce" />
                  <p className="font-serif text-xs font-bold text-[#292D28]">Sunrise Salon</p>
                  <p className="text-[10px] text-[#292D28]/70">12 Lake Road, Indiranagar</p>
                  <p className="text-[9px] text-[#6F8065] font-semibold mt-1">Open Mon–Sat 9AM–8PM • Sunday Closed</p>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
