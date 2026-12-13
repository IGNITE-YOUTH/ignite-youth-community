
import { useEffect, useLayoutEffect } from 'react'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { LoadingProvider } from './context/LoadingContext'
import { useGlobalLoading } from './context/LoadingContext'

import Home from './pages/Home'
import About from './pages/About'
import Events from './pages/Events'
import Projects from './pages/Projects'
import Membership from './pages/Membership'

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
import ManageMembership from './pages/admin/ManageMembership'
import ManageInterviewSchedules from './pages/admin/ManageInterviewSchedules'
import InterviewBooking from './pages/InterviewBooking'
import ManageInterviewBookings from './pages/admin/ManageInterviewBookings'
import Contact from './pages/Contact'

function PageTitle() {
  const location = useLocation()

  useEffect(() => {
    const path = location.pathname

    const titles: Record<string, string> = {
      '/': 'Home',
      '/about': 'About Us',
      '/projects': 'Our Projects',
      '/events': 'Events',
      '/membership': 'Join IYC',
      '/wings': 'Our Wings',
      '/contact': 'Contact Us',
      '/interview-booking': 'Book an Interview',
      '/admin': 'Admin Login',
      '/admin/dashboard': 'Admin Dashboard',
      '/admin/events': 'Manage Events',
      '/admin/projects': 'Manage Projects',
      '/admin/membership-applications': 'Manage Membership',
      '/admin/interview-bookings': 'Interview Bookings',
      '/admin/interview-schedules': 'Interview Schedules',
      '/admin/registrations': 'Manage Registrations',
      '/admin/attendance': 'Manage Attendance',
      '/admin/attendance-reports': 'Attendance Reports',
    }

    let pageTitle = titles[path]

    if (path.startsWith('/events/') && path.endsWith('/register')) {
      pageTitle = 'Event Registration'
    } else if (path.startsWith('/events/') && path.endsWith('/attendance')) {
      pageTitle = 'Event Attendance'
    } else if (path.startsWith('/events/')) {
      pageTitle = 'Event Details'
    }

    if (!pageTitle) {
      pageTitle = 'Page Not Found'
    }

    document.title = `Ignite Youth Community | ${pageTitle}`
  }, [location.pathname])

  return null
}

function NavigationLoader() {
  const location = useLocation()
  const { setNavigationLoading } = useGlobalLoading()

  useEffect(() => {
    setNavigationLoading(true)

    const timer = window.setTimeout(() => {
      setNavigationLoading(false)
    }, 2000)

    return () => window.clearTimeout(timer)
  }, [location.pathname, location.search, setNavigationLoading])

  return null
}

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



function ScrollToTop() {
  const { pathname } = useLocation()

  useLayoutEffect(() => {
    // Disable browser's automatic scroll restoration
    window.history.scrollRestoration = 'manual'

    const scrollToTop = () => {
      window.scrollTo(0, 0)
    }

    scrollToTop()

    // Handle browser refresh and page restoration
    window.addEventListener('pageshow', scrollToTop)

    return () => {
      window.removeEventListener('pageshow', scrollToTop)
    }
  }, [pathname])

  return null
}



function AppRoutes() {
  return (
<>
  <ScrollToTop />
  <PageTitle />
  <NavigationLoader />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/membership" element={<Membership />} />
        <Route path="/wings" element={<Wings />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/admin/projects" element={<ManageProjects />} />
        <Route path="/admin/membership-applications" element={<ManageMembership />} />
        <Route path="/interview-booking" element={<InterviewBooking />} />
        <Route
  path="/admin/interview-bookings"
  element={<ManageInterviewBookings />}
/>
        <Route
          path="/admin/interview-schedules"
          element={<ManageInterviewSchedules />}
        />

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

        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/events" element={<ManageEvents />} />
        <Route path="/admin/registrations" element={<ManageRegistrations />} />
        <Route path="/admin/attendance" element={<ManageAttendance />} />
        <Route
          path="/admin/attendance-reports"
          element={<AttendanceReports />}
        />

        <Route path="*" element={<ComingSoon title="Page Not Found" />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <LoadingProvider>
        <AppRoutes />
      </LoadingProvider>
    </BrowserRouter>
  )
}

export default App
