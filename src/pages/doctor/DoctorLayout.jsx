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
  CheckCircleOutlined,
} from '@ant-design/icons'
import Sidebar from '../../components/shared/Sidebar'
import AppHeader from '../../components/shared/Header'

const { Content } = Layout

const DoctorLayout = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    await signOut(auth)
    localStorage.clear()
    navigate('/login')
  }

  const handleMenuToggle = () => {
    setMobileOpen(!mobileOpen)
  }

  const handleMenuClose = () => {
    setMobileOpen(false)
  }

  const menuItems = [
    {
      key: '/doctor/dashboard',
      icon: <DashboardOutlined />,
      label: 'Bosh sahifa',
    },
    {
      key: '/doctor/requests',
      icon: <TeamOutlined />,
      label: 'Yangi navbat',
    },
    {
      key: '/doctor/accepted',
      icon: <CheckCircleOutlined />,
      label: 'Qabul qilingan',
    },
    {
      key: '/doctor/appointments-history',
      icon: <CalendarOutlined />,
      label: 'Arizalar tarixi',
    },
    { key: '/doctor/profile', icon: <UserOutlined />, label: 'Profil' },
  ]

  return (
    <Layout style={{ minHeight: '100vh', maxHeight: '100vh' }}>
      {/* 🔹 Sidebar — katta ekranda doimiy, mobil ekranda Drawer */}
      <Sidebar
        logo='🏥 Navbat.uz'
        menuItems={menuItems}
        selectedKey={location.pathname}
        onMenuClick={(key) => navigate(key)}
        mobileOpen={mobileOpen}
        onClose={handleMenuClose}
      />

      <Layout>
        {/* 🔹 Header — menyu tugmasi Drawer’ni boshqaradi */}
        <AppHeader
          title='Shifokor kabineti'
          onLogout={handleLogout}
          onMenuToggle={handleMenuToggle}
        />

        <Content
          style={{
            backgroundColor: '#f9fafb',
            minHeight: 'calc(100% - 64px)',
            maxHeight: 'calc(100% - 64px)',
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}

export default DoctorLayout
