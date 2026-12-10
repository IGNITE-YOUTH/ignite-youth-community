
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home'
import About from './pages/About'
import Events from './pages/Events'
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'
import ManageEvents from './pages/admin/ManageEvents'
import EventDetails from './pages/EventDetails'
import EventRegistration from './pages/EventRegistration'
import ManageRegistrations from './pages/admin/ManageRegistrations'
import ManageAttendance from './pages/admin/ManageAttendance'
import AttendanceReports from './pages/admin/AttendanceReports'
import EventAttendance from './pages/EventAttendance'
import Wings from './pages/Wings'
import ManageProjects from './pages/admin/ManageProjects'

function ComingSoon({ title }: { title: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8F5] px-6 text-center">
      <img
        src="/images/iyc-logo.webp"
        alt="IYC Logo"
        className="mb-8 h-24 w-24 object-contain"
      />

      <p className="text-xs font-bold uppercase tracking-[3px] text-[#008F8C]">
        Ignite Youth Community
      </p>

      <h1 className="mt-4 text-4xl font-normal text-[#173B3A]">
        {title}
      </h1>

      <p className="mt-4 text-sm text-[#596563]">
        This page is currently being developed.
      </p>

      <Link
        to="/"
        className="mt-8 rounded-full bg-[#008F8C] px-7 py-3 font-semibold text-white transition hover:bg-[#007B78]"
      >
        Back to Home
      </Link>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<ComingSoon title="Our Projects" />} />
        <Route path="/wings" element={<Wings />} />
        <Route path="/admin/projects" element={<ManageProjects />} />

        <Route path="/events" element={<Events />} />
        <Route path="/events/:eventId" element={<EventDetails />} />
        <Route
          path="/events/:eventId/register"
          element={<EventRegistration />}
        />
        <Route
          path="/events/:eventId/attendance"
          element={<EventAttendance />}
        />

        <Route path="/membership" element={<ComingSoon title="Join IYC" />} />

        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/events" element={<ManageEvents />} />
        <Route path="/admin/registrations" element={<ManageRegistrations />} />
        <Route path="/admin/attendance" element={<ManageAttendance />} />
        <Route path="/admin/attendance-reports" element={<AttendanceReports />} />

        <Route path="*" element={<ComingSoon title="Page Not Found" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
