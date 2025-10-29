import React, { useState } from 'react'
import { Layout } from 'antd'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../../firebase/config'
import {
  DashboardOutlined,
  TeamOutlined,
  CalendarOutlined,
  UserOutlined,
} from '@ant-design/icons'
import Sidebar from '../../components/shared/Sidebar'
import AppHeader from '../../components/shared/Header'

const { Content } = Layout

const PatientLayout = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await signOut(auth)
    localStorage.clear()
    navigate('/login')
  }

  const menuItems = [
    {
      key: '/patient/dashboard',
      icon: <DashboardOutlined />,
      label: 'Bosh sahifa',
    },
    { key: '/patient/doctors', icon: <TeamOutlined />, label: 'Shifokorlar' },
    {
      key: '/patient/appointments',
      icon: <CalendarOutlined />,
      label: 'Navbatlar',
    },
    { key: '/patient/profile', icon: <UserOutlined />, label: 'Profil' },
  ]

  return (
    <Layout style={{ minHeight: '100vh', maxHeight: '100vh' }}>
      {/* 🔹 Sidebar (desktop + mobil Drawer) */}
      <Sidebar
        logo='🏥 Navbat.uz'
        menuItems={menuItems}
        selectedKey={location.pathname}
        onMenuClick={(key) => {
          navigate(key)
          setMobileOpen(false) // mobilda menu tanlanganda Drawer yopiladi
        }}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* 🔹 Asosiy qism (Header + Content) */}
      <Layout>
        <AppHeader
          title='Bemor paneli'
          onLogout={handleLogout}
          onMenuToggle={() => setMobileOpen(true)} // header tugmasi bosilganda drawer ochiladi
        />

        <Content
          style={{
            backgroundColor: '#f9fafb',
            minHeight: 'calc(100% - 64px)',
            maxHeight: 'calc(100% - 64px)',
            overflow: 'auto',
            padding: '16px',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default PatientLayout
