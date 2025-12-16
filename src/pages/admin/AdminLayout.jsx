import React, { useState } from 'react'
import { Layout } from 'antd'
import {
  DashboardOutlined,
  TeamOutlined,
  CalendarOutlined,
} from '@ant-design/icons'
import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { signOut } from 'firebase/auth'
import { auth } from '../../firebase/config'
import Sidebar from '../../components/shared/Sidebar'
import AppHeader from '../../components/shared/Header'

const { Content } = Layout

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  // 🔹 Chiqish funksiyasi
  const handleLogout = async () => {
    try {
      await signOut(auth)
      localStorage.clear()
      navigate('/login', { replace: true })
    } catch (err) {
      console.error('Logout xatosi:', err)
    }
  }

  // 🔹 Sidebar menyular
  const menuItems = [
    {
      key: '/admin/dashboard',
      icon: <DashboardOutlined />,
      label: 'Bosh sahifa',
    },
    {
      key: '/admin/doctors',
      icon: <TeamOutlined />,
      label: 'Shifokorlar',
    },
    {
      key: '/admin/all-appointments',
      icon: <CalendarOutlined />,
      label: 'Qabullar',
    },
  ]

  // 🔹 Mobil menyuni boshqarish
  const handleMenuToggle = () => setMobileOpen(!mobileOpen)
  const handleMenuClose = () => setMobileOpen(false)

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* 🔹 Sidebar — katta ekranlarda Sider, mobil ekranlarda Drawer */}
      <Sidebar
        logo='⚙️ Admin Panel'
        menuItems={menuItems}
        selectedKey={location.pathname}
        onMenuClick={(key) => {
          navigate(key)
          setMobileOpen(false)
        }}
        mobileOpen={mobileOpen}
        onClose={handleMenuClose}
      />

      {/* 🔹 Asosiy kontent qismi */}
      <Layout>
        {/* 🔹 Header */}
        <AppHeader
          title='Admin paneli'
          onLogout={handleLogout}
          onMenuToggle={handleMenuToggle}
        />

        {/* 🔹 Kontent */}
        <Content
          style={{
            backgroundColor: '#f9fafb',
            minHeight: 'calc(100vh - 64px)',
            maxHeight: 'calc(100vh - 64px)',
            overflow: 'auto',
            padding: '1.5rem',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  )
}
