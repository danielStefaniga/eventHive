import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import CompleteProfile from './pages/CompleteProfile.jsx';
import Profile from './pages/Profile.jsx';

import Home from './pages/Home.jsx';
import EventDetails from './pages/EventDetails.jsx';
import MyEvents from './pages/MyEvents.jsx';

import OrganizerEvents from './pages/OrganizerEvents.jsx';
import CreateEvent from './pages/CreateEvent.jsx';
import EditEvent from './pages/EditEvent.jsx';

import Admin from './pages/Admin.jsx';
import TestPage from './pages/TestPage.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/complete-profile" element={<CompleteProfile />} />

          {/* Any logged-in user */}
          <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/events/:id" element={<ProtectedRoute><EventDetails /></ProtectedRoute>} />
          <Route path="/my-events" element={<ProtectedRoute><MyEvents /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

          {/* Organizer only */}
          <Route path="/organizer/events"
                  element={<ProtectedRoute requireRole="organizer"><OrganizerEvents /></ProtectedRoute>} />
          <Route path="/organizer/events/new"
                  element={<ProtectedRoute requireRole="organizer"><CreateEvent /></ProtectedRoute>} />
          <Route path="/organizer/events/:id/edit"
                  element={<ProtectedRoute requireRole="organizer"><EditEvent /></ProtectedRoute>} />

          {/* Admin only */}
          <Route path="/admin" element={<ProtectedRoute requireRole="admin"><Admin /></ProtectedRoute>} />

          {/* Temporary test page – remove before deployment */}
          <Route path="/test" element={<ProtectedRoute><TestPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to ="/" replace />} />
        </Routes>
      </main>
    </>
  );
}