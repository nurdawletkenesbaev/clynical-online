import React from 'react'
import { Layout, Menu, Drawer } from 'antd'

const { Sider } = Layout

const Sidebar = ({
  logo,
  menuItems,
  onMenuClick,
  selectedKey,
  mobileOpen,
  onClose,
}) => {
  return (
    <>
      {/* 🔹 Katta ekranlar uchun Sidebar */}
      <Sider
        breakpoint='md'
        collapsedWidth='0'
        trigger={null}
        style={{
          background: '#001529',
          minHeight: '100vh',
          position: 'sticky',
          top: 0,
          left: 0,
          display: 'block',
        }}
        className='sidebar-desktop'
      >
        <div
          style={{
            textAlign: 'center',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            color: 'white',
          }}
        >
          {logo}
        </div>

        <Menu
          theme='dark'
          mode='inline'
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => onMenuClick(key)}
        />
      </Sider>

      {/* 🔹 Mobil uchun Drawer menyu */}
      <Drawer
        title={logo}
        placement='left'
        closable
        onClose={onClose}
        open={mobileOpen}
        bodyStyle={{ padding: 0 }}
        width={220}
      >
        <Menu
          theme='light'
          mode='inline'
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => {
            onMenuClick(key)
            onClose()
          }}
        />
      </Drawer>
    </>
  )
}

export default Sidebar
