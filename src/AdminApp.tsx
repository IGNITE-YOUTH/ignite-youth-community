import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { LoadingProvider } from './context/LoadingContext'

import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageEvents from './pages/admin/ManageEvents'
import ManageRegistrations from './pages/admin/ManageRegistrations'
import ManageAttendance from './pages/admin/ManageAttendance'
import AttendanceReports from './pages/admin/AttendanceReports'
import ManageProjects from './pages/admin/ManageProjects'
import ManageGallery from './pages/admin/ManageGallery'
import ManageMembership from './pages/admin/ManageMembership'
import ManageInterviewSchedules from './pages/admin/ManageInterviewSchedules'
import ManageInterviewBookings from './pages/admin/ManageInterviewBookings'

function AdminRoutes() {
  return (
    <Routes>
      <Route path="/" element={<AdminLogin />} />
      <Route path="/admin" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/events" element={<ManageEvents />} />
      <Route path="/admin/registrations" element={<ManageRegistrations />} />
      <Route path="/admin/attendance" element={<ManageAttendance />} />
      <Route path="/admin/attendance-reports" element={<AttendanceReports />} />
      <Route path="/admin/projects" element={<ManageProjects />} />
      <Route path="/admin/gallery" element={<ManageGallery />} />
      <Route path="/admin/membership-applications" element={<ManageMembership />} />
      <Route path="/admin/interview-schedules" element={<ManageInterviewSchedules />} />
      <Route path="/admin/interview-bookings" element={<ManageInterviewBookings />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function AdminApp() {
  return (
    <HashRouter>
      <LoadingProvider>
        <AdminRoutes />
      </LoadingProvider>
    </HashRouter>
  )
}
