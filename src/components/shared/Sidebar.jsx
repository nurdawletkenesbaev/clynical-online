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
      {/* 🔹 Katta ekran uchun Sidebar */}
      <Sider
        breakpoint='md'
        collapsedWidth='0'
        trigger={null}
        className='hidden md:block'
      >
        <div
          style={{
            textAlign: 'center',
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              color: 'white',
              textAlign: 'center',
              padding: 10,
              fontWeight: 'bold',
            }}
          >
            {logo}
          </span>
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
