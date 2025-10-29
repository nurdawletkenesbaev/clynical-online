import { useEffect, useState } from 'react'
import {
  Layout,
  Card,
  Button,
  Row,
  Col,
  List,
  Avatar,
  Tag,
  Empty,
  Spin,
} from 'antd'
import { Outlet, useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../../firebase/auth'
import { db } from '../../firebase/config'
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import {
  CalendarOutlined,
  UserOutlined,
  PlusOutlined,
} from '@ant-design/icons'

const { Content } = Layout

export default function DoctorDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [todayAccepted, setTodayAccepted] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const current = getCurrentUser()
      if (!current) {
        navigate('/login')
        return
      }
      setUser(current)

      const today = new Date().toISOString().slice(0, 10)
      const q = query(
        collection(db, 'appointments'),
        where('doctorId', '==', current.uid),
        where('status', '==', 'accepted'),
        orderBy('createdAt', 'desc')
      )
      const snap = await getDocs(q)
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))

      setAppointments(list)

      const found = list.filter((a) => a.visitDate === today)
      setTodayAccepted(found || [])
    } catch (err) {
      console.error('Dashboard yuklashda xatolik:', err)
    } finally {
      setLoading(false)
    }
  }

  const statusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'orange'
      case 'accepted':
        return 'green'
      case 'rejected':
        return 'red'
      default:
        return 'default'
    }
  }

  const statusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Kutilmoqda'
      case 'accepted':
        return 'Qabul qilindi'
      case 'rejected':
        return 'Rad etildi'
      default:
        return status
    }
  }

  return (
    <Content
      style={{
        padding: '16px',
        background: '#f5f5f5',
        minHeight: '100vh',
      }}
    >
      <h1
        style={{
          textAlign: 'center',
          marginBottom: 24,
          fontSize: 24,
          lineHeight: 1.2,
        }}
      >
        Xush kelibsiz, <br className='md:hidden' />{' '}
        <span style={{ color: '#1677ff' }}>
          {user?.fullName || 'Shifokor'}
        </span>
      </h1>

      {loading ? (
        <div style={{ textAlign: 'center', marginTop: 60 }}>
          <Spin size='large' />
        </div>
      ) : (
        <>
          {/* 🔹 1. Bugungi qabullar */}
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col xs={24}>
              <Card
                title={
                  <span style={{ fontSize: 18 }}>
                    <CalendarOutlined /> Bugungi qabullar
                  </span>
                }
                style={{
                  background: '#fff',
                  borderRadius: 12,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                }}
              >
                {todayAccepted.length > 0 ? (
                  <List
                    itemLayout='horizontal'
                    dataSource={todayAccepted}
                    renderItem={(item) => (
                      <List.Item
                        style={{
                          flexDirection: 'column',
                          alignItems: 'flex-start',
                          padding: '12px 0',
                          borderBottom: '1px solid #f0f0f0',
                        }}
                      >
                        <div style={{ display: 'flex', gap: 12 }}>
                          <Avatar size={48} icon={<UserOutlined />} />
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 500, fontSize: 16 }}>
                              {item.patientName}
                            </div>
                            <div style={{ fontSize: 13, color: '#666' }}>
                              {item.visitDate}
                            </div>
                            <div
                              style={{
                                marginTop: 4,
                                fontSize: 13,
                                color: '#666',
                              }}
                            >
                              {item.message || 'Xabar yozilmagan'}
                            </div>
                            <Tag
                              color={statusColor(item.status)}
                              style={{ marginTop: 8 }}
                            >
                              {statusText(item.status)}
                            </Tag>
                          </div>
                        </div>
                      </List.Item>
                    )}
                  />
                ) : (
                  <Empty
                    description='Bugungi qabullar yo‘q'
                    style={{ marginTop: 24 }}
                  />
                )}
              </Card>
            </Col>
          </Row>

          {/* 🔹 2. Tezkor tugmalar */}
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12}>
              <Card
                style={{
                  background: '#fff',
                  borderRadius: 12,
                  textAlign: 'center',
                }}
              >
                <Button
                  type='primary'
                  block
                  icon={<PlusOutlined />}
                  onClick={() => navigate('/doctor/requests')}
                >
                  Yangi navbatlar
                </Button>
              </Card>
            </Col>
            <Col xs={24} sm={12}>
              <Card
                style={{
                  background: '#fff',
                  borderRadius: 12,
                  textAlign: 'center',
                }}
              >
                <Button
                  block
                  onClick={() => navigate('/doctor/appointments-history')}
                >
                  Barcha qabullar
                </Button>
              </Card>
            </Col>
          </Row>

          {/* 🔹 3. Ichki yo‘nalishlar uchun joy */}
          <Outlet />
        </>
      )}
    </Content>
  )
}
