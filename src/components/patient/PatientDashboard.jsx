import { useEffect, useState } from 'react'
import {
  Layout,
  Card,
  Button,
  Row,
  Col,
  List,
  Avatar,
  Empty,
  Tag,
  Typography,
} from 'antd'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../../firebase/auth'
import { db } from '../../firebase/config'
import { collection, query, where, getDocs } from 'firebase/firestore'
import { CalendarOutlined, UserOutlined } from '@ant-design/icons'

const { Content } = Layout
const { Title, Text } = Typography

export default function PatientDashboard() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [todayAppt, setTodayAppt] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const current = getCurrentUser()
    if (!current) {
      navigate('/login')
      return
    }
    setUser(current)
    loadAppointments(current.uid)
  }, [navigate])

  const loadAppointments = async (uid) => {
    try {
      const q = query(
        collection(db, 'appointments'),
        where('patientId', '==', uid)
      )
      const snap = await getDocs(q)
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setAppointments(list)

      const today = new Date().toISOString().slice(0, 10)
      const found = list.find((a) => a.visitDate === today)
      setTodayAppt(found || null)
    } catch (err) {
      console.error('Navbatlarni yuklashda xatolik:', err)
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
        background: '#f9fafb',
        minHeight: 'calc(100vh - 64px)',
        overflow: 'auto',
      }}
    >
      <Title
        level={3}
        style={{
          textAlign: 'center',
          marginBottom: 24,
          fontSize: '1.6rem',
          lineHeight: 1.2,
        }}
      >
        Xush kelibsiz, <br className='sm:hidden' /> {user?.fullName || 'Bemor'}
      </Title>

      {/* === Bugungi navbat === */}
      <Row gutter={[16, 16]}>
        <Col xs={24}>
          <Card
            title={
              <span style={{ fontSize: 18 }}>
                <CalendarOutlined /> Bugungi navbat
              </span>
            }
            bordered={false}
            bodyStyle={{ padding: '16px' }}
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            {todayAppt ? (
              <Row align='middle' gutter={[12, 12]}>
                <Col xs={24} sm={4} style={{ textAlign: 'center' }}>
                  <Avatar size={64} icon={<UserOutlined />} />
                </Col>
                <Col xs={24} sm={14}>
                  <div style={{ fontSize: 16, fontWeight: 500 }}>
                    {todayAppt.doctorName}
                  </div>
                  <Text type='secondary'>{todayAppt.visitDate}</Text>
                </Col>
                <Col xs={24} sm={6} style={{ textAlign: 'center' }}>
                  <Tag
                    color={statusColor(todayAppt.status)}
                    style={{ marginTop: 8 }}
                  >
                    {statusText(todayAppt.status)}
                  </Tag>
                </Col>
              </Row>
            ) : (
              <Empty description='Bugungi navbat yo‘q' />
            )}
          </Card>
        </Col>
      </Row>

      {/* === So‘nggi navbatlar === */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24}>
          <Card
            title='So‘nggi navbatlar'
            bordered={false}
            bodyStyle={{ padding: '12px 16px' }}
            style={{
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            <List
              loading={loading}
              itemLayout='horizontal'
              dataSource={appointments.slice(0, 5)}
              locale={{
                emptyText: <Empty description='Navbatlar topilmadi' />,
              }}
              renderItem={(item) => (
                <List.Item
                  actions={[
                    <Tag color={statusColor(item.status)}>
                      {statusText(item.status)}
                    </Tag>,
                  ]}
                >
                  <List.Item.Meta
                    avatar={<Avatar icon={<CalendarOutlined />} />}
                    title={
                      <div style={{ fontSize: 16 }}>
                        <strong>{item.doctorName}</strong>{' '}
                        <span style={{ fontSize: 13, color: '#999' }}>
                          {item.time}
                        </span>
                      </div>
                    }
                    description={
                      <div style={{ color: '#666', fontSize: 13 }}>
                        {item.message || 'Xabar yo‘q'} <br />
                        <small>{item.visitDate}</small>
                      </div>
                    }
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
      </Row>

      {/* === Tezkor tugmalar === */}
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12}>
          <Card bordered={false} style={{ borderRadius: 12 }}>
            <Button
              type='primary'
              block
              size='large'
              icon={<CalendarOutlined />}
              onClick={() => navigate('/patient/doctors')}
            >
              Yangi navbat olish
            </Button>
          </Card>
        </Col>
        <Col xs={24} sm={12}>
          <Card bordered={false} style={{ borderRadius: 12 }}>
            <Button
              block
              size='large'
              onClick={() => navigate('/patient/appointments')}
            >
              Barcha navbatlar
            </Button>
          </Card>
        </Col>
      </Row>
    </Content>
  )
}
