import React from 'react'
import { Layout, Dropdown, Menu, Avatar, Button } from 'antd'
import { UserOutlined, LogoutOutlined, MenuOutlined } from '@ant-design/icons'

const { Header } = Layout

const AppHeader = ({ title, onLogout, onMenuToggle }) => {
  const dropdownMenu = (
    <Menu
      items={[
        {
          key: 'logout',
          icon: <LogoutOutlined />,
          danger: true,
          label: 'Chiqish',
          onClick: onLogout,
        },
      ]}
    />
  )

  return (
    <Header
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#ffffff',
        boxShadow: '0 3px 7px rgba(0, 0, 0, 0.05)',
        padding: '0 16px',
        height: 64,
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Chap: menyu tugmasi + sarlavha */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* 🔹 Mobil menyu tugmasi (faqat kichik ekranlarda ko‘rinadi) */}
        <Button
          type='text'
          icon={<MenuOutlined style={{ fontSize: 18 }} />}
          onClick={onMenuToggle}
          style={{
            display: 'none',
          }}
          className='menu-toggle-btn'
        />
        <h2
          style={{
            fontSize: 16,
            fontWeight: 600,
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {title}
        </h2>
      </div>

      {/* O‘ng: foydalanuvchi menyusi */}
      <Dropdown
        overlay={dropdownMenu}
        placement='bottomRight'
        trigger={['click']}
      >
        <Avatar
          size={40}
          icon={<UserOutlined />}
          style={{ cursor: 'pointer', backgroundColor: '#1677ff' }}
        />
      </Dropdown>
    </Header>
  )
}

export default AppHeader
