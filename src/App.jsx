import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom'
import { auth } from './firebase/config'
import { getUserRole } from './firebase/firestore'
import { useEffect, useState } from 'react'
import { Spin } from 'antd'
// Yangi komponentni import qilamiz
import ProtectedRoute from './components/shared/ProtectedRoute'

// Layout sahifalar
import DoctorLayout from './pages/doctor/DoctorLayout'
import AdminLayout from './pages/admin/AdminLayout'
import PatientLayout from './pages/patient/PatientLayout'

// Auth sahifalar
import Register from './pages/Register'
import Login from './pages/Login'

// Ichki sahifalar
import DoctorDashboard from './components/doctor/DoctorDashboard'
import AppointmentRequests from './components/doctor/AppointmentRequests'
import AcceptedAppointments from './components/doctor/AcceptedAppointments'
import DoctorProfile from './components/doctor/DoctorProfile'
import PatientDashboard from './components/patient/PatientDashboard'
import DoctorList from './components/patient/DoctorList'
import AppointmentHistory from './components/patient/AllAppointment'
import PatientProfile from './components/patient/PatientProfile'
import AdminDashboard from './components/admin/AdminDashboard'
import AdminDoctors from './components/admin/AdminDoctors'
import DoctorAppointmentHistory from './components/doctor/DoctorAppointmentHistory'
import AllAppointments from './components/admin/AllAppointments'
import ScrollToTop from './components/ScrollToTop'

export default function App() {
  const [user, setUser] = useState(null)
  const [role, setRole] = useState(null)
  // 💡 useNavigate ni o'chirib tashlaymiz, chunki biz endi Navigate komponentidan foydalanamiz
  // const navigate = useNavigate() // O'CHIRILDI
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (u) => {
      if (u) {
        setUser(u)
        try {
          const userRole = await getUserRole(u.uid)
          setRole(userRole)
        } catch (err) {
          console.error('❌ getUserRole xatosi:', err)
          setRole(null)
        }
      } else {
        setUser(null)
        setRole(null)
      }

      // 💡 Auth va Rolni olish tugagach loading ni false qilamiz
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  // 💡 ENG MUHIM O'ZGARIH: useEffect ichidagi navigate chaqiruvlari O'CHIRILDI!
  // Bu route loopni to'xtatadi.

  // 🔹 1. Birlashgan Yuklanish Holati
  if (loading) {
    return (
      <div
        style={{
          height: '100vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#f9fafb',
        }}
      >
        <Spin size='large' tip='Maʼlumotlar yuklanmoqda...' />
      </div>
    )
  }

  // 🔹 2. Asosiy Router Tuzilishi
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* 2.1 Ochiq Route'lar (Login/Register) */}
        <Route path='/login' element={<Login />} />
        <Route path='/register' element={<Register />} />

        {/* 2.2 Asosiy sahifaga yo'naltirish (Agar user mavjud bo'lsa, o'z dashboardiga) */}
        <Route
          path='/'
          element={
            user ? (
              <Navigate to={`/${role}/dashboard`} replace />
            ) : (
              <Navigate to='/login' replace />
            )
          }
        />

        {/* 2.3 Himoyalangan Route'lar uchun asosiy guruh */}
        {/* ProtectedRoute komponenti user va role'ni tekshiradi */}
        <Route element={<ProtectedRoute user={user} role={role} />}>
          {/* Admin Route'lari */}
          <Route path='/admin/*' element={<AdminLayout />}>
            <Route index element={<Navigate to='dashboard' replace />} />
            <Route path='dashboard' element={<AdminDashboard />} />
            <Route path='doctors' element={<AdminDoctors />} />
            <Route path='all-appointments' element={<AllAppointments />} />
            <Route path='*' element={<Navigate to='dashboard' replace />} />
          </Route>

          {/* Doctor Route'lari */}
          <Route path='/doctor' element={<DoctorLayout />}>
            <Route index element={<Navigate to='dashboard' replace />} />
            <Route path='dashboard' element={<DoctorDashboard />} />
            <Route path='requests' element={<AppointmentRequests />} />
            <Route path='accepted' element={<AcceptedAppointments />} />
            <Route
              path='appointments-history'
              element={<DoctorAppointmentHistory />}
            />
            <Route path='profile' element={<DoctorProfile />} />
            <Route path='*' element={<Navigate to='dashboard' replace />} />
          </Route>

          {/* Patient Route'lari */}
          <Route path='/patient' element={<PatientLayout />}>
            <Route index element={<Navigate to='dashboard' replace />} />
            <Route path='dashboard' element={<PatientDashboard />} />
            <Route path='doctors' element={<DoctorList />} />
            <Route path='appointments' element={<AppointmentHistory />} />
            <Route path='profile' element={<PatientProfile />} />
            <Route path='*' element={<Navigate to='dashboard' replace />} />
          </Route>

          {/* 404 Not Found sahifasi (Himoyalangan kontent ichida) */}
          <Route
            path='*'
            element={<Navigate to={`/${role}/dashboard`} replace />}
          />
        </Route>

        {/* 2.4 Boshqa barcha route'lar (404) */}
        <Route path='*' element={<h1>404 Sahifa topilmadi</h1>} />
      </Routes>
    </>
  )
}
