import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { EventProvider } from './context/EventContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Toast from './components/Toast';
import HomePage from './pages/HomePage';
import ExploreEventsPage from './pages/ExploreEventsPage';
import InteractiveMapPage from './pages/InteractiveMapPage';
import ManageEventsPage from './pages/ManageEventsPage';
import DashboardPage from './pages/DashboardPage';
import EventDetailsPage from './pages/EventDetailsPage';
import AboutPage from './pages/AboutPage';
import AuthPage from './pages/AuthPage';

export default function App() {
  return (
    <BrowserRouter>
      <EventProvider>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExploreEventsPage />} />
              <Route path="/map" element={<InteractiveMapPage />} />
              <Route path="/manage" element={<ManageEventsPage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/events/:id" element={<EventDetailsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <Toast />
        </div>
      </EventProvider>
    </BrowserRouter>
  );
}
