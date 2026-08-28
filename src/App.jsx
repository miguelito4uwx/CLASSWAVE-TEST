import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import Navigation from './components/Navigation'
import LoadingState from './components/LoadingState'
import { useAuth } from './hooks/useAuth'

import Landing from './pages/Landing'
import Login from './pages/Login'
import SignUp from './pages/SignUp'
import Dashboard from './pages/Dashboard'
import Classes from './pages/Classes'
import ClassDetail from './pages/ClassDetail'
import Requests from './pages/Requests'
import Moderation from './pages/Moderation'
import Profile from './pages/Profile'
import Admin from './pages/Admin'
import Help from './pages/Help'
import NotFound from './pages/NotFound'

function OwnerOnly({ children }) {
  const { role } = useAuth()
  if (role !== 'owner') return <Navigate to="/app" replace />
  return children
}

function AppLayout() {
  const { user, loading, isConfigured } = useAuth()

  if (loading) {
    return <LoadingState label="Loading ClassWave…" />
  }

  if (isConfigured && !user) {
    return <Navigate to="/login" replace />
  }

  return (
    <>
      <Navigation />
      <main>
        <Outlet />
      </main>
    </>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />

      <Route path="/app" element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="classes" element={<Classes />} />
        <Route path="classes/:classId" element={<ClassDetail />} />
        <Route path="requests" element={<Requests />} />
        <Route path="moderation" element={<Moderation />} />
        <Route path="profile" element={<Profile />} />
        <Route path="admin" element={<OwnerOnly><Admin /></OwnerOnly>} />
        <Route path="help" element={<Help />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
