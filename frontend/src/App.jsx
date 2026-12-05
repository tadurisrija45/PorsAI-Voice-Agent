import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import TaraVoiceWidget from './components/TaraVoiceWidget';
import ScrollToTop from './components/ScrollToTop';

// 9 Master Screens
import HomePage from './pages/HomePage';
import VoiceReceptionistPage from './pages/VoiceReceptionistPage';
import ServicesPage from './pages/ServicesPage';
import BookingPage from './pages/BookingPage';
import TeamPage from './pages/TeamPage';
import MyAppointmentsPage from './pages/MyAppointmentsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen w-full max-w-full overflow-x-hidden flex flex-col bg-[#FAF5EE] text-[#292D28] font-sans antialiased selection:bg-[#D98B73] selection:text-white">
        {/* Universal Luxury Navigation */}
        <Navbar />

        {/* Dynamic Route Content */}
        <main className="flex-grow w-full max-w-full overflow-x-hidden">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/voice-receptionist" element={<VoiceReceptionistPage />} />
            <Route path="/services" element={<ServicesPage />} />
            <Route path="/book" element={<BookingPage />} />
            <Route path="/team" element={<TeamPage />} />
            <Route path="/my-appointments" element={<MyAppointmentsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
          </Routes>
        </main>

        {/* Global Floating Quick-Access Tara Widget */}
        <TaraVoiceWidget />

        {/* Universal Footer */}
        <Footer />
      </div>
    </BrowserRouter>
  );
}
