import { useEffect, useState } from 'react'
import {
  Layout,
  Card,
  Row,
  Col,
  Statistic,
  List,
  Avatar,
  Tag,
  Empty,
  message,
  Spin,
} from 'antd'
import { collection, getDocs, orderBy, query, limit } from 'firebase/firestore'
import { db } from '../../firebase/config'
import {
  TeamOutlined,
  UserOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons'

const { Content } = Layout

export default function AdminDashboard() {
  const [users, setUsers] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const userSnap = await getDocs(collection(db, 'users'))
      const userData = userSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
      setUsers(userData)

      const appointmentSnap = await getDocs(
        query(collection(db, 'appointments'), orderBy('createdAt', 'desc'), limit(10))
      )
      const appointmentData = appointmentSnap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      setAppointments(appointmentData)
    } catch (err) {
      console.error('Xatolik:', err)
      message.error('Maʼlumotlarni yuklashda xatolik yuz berdi!')
    } finally {
      setLoading(false)
    }
  }

  const doctors = users.filter((u) => u.role === 'doctor')
  const patients = users.filter((u) => u.role === 'patient')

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
        padding: '1rem',
        backgroundColor: '#f9fafb',
        minHeight: '100vh',
      }}
    >
      {loading ? (
        <div style={{ textAlign: 'center', marginTop: 80 }}>
          <Spin size='large' tip='Yuklanmoqda...' />
        </div>
      ) : (
        <>
          {/* ====== 1. Statistikalar bo‘limi ====== */}
          <Row
            gutter={[16, 16]} // 🔹 Mobil uchun pastga joy ajratish
            style={{ marginBottom: 16 }}
          >
            <Col xs={24} sm={12} md={6}>
              <Card bordered={false} style={{ borderRadius: 12, textAlign: 'center' }}>
                <Statistic
                  title='Jami shifokorlar'
                  value={doctors.length}
                  prefix={<TeamOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card bordered={false} style={{ borderRadius: 12, textAlign: 'center' }}>
                <Statistic
                  title='Jami bemorlar'
                  value={patients.length}
                  prefix={<UserOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card bordered={false} style={{ borderRadius: 12, textAlign: 'center' }}>
                <Statistic
                  title='Jami navbatlar'
                  value={appointments.length}
                  prefix={<CalendarOutlined />}
                />
              </Card>
            </Col>
            <Col xs={24} sm={12} md={6}>
              <Card bordered={false} style={{ borderRadius: 12, textAlign: 'center' }}>
                <Statistic
                  title='Qabul qilinganlar'
                  value={appointments.filter((a) => a.status === 'accepted').length}
                  prefix={<CheckCircleOutlined />}
                />
              </Card>
            </Col>
          </Row>

          {/* ====== 2. So‘nggi navbatlar ====== */}
          <Card
            title={<span style={{ fontSize: 18 }}>🕒 So‘nggi 10 navbat</span>}
            bordered={false}
            style={{
              borderRadius: 12,
              marginBottom: 24,
              boxShadow: '0 2px 6px rgba(0,0,0,0.05)',
              overflowX: 'auto',
            }}
            bodyStyle={{ padding: '1rem' }}
          >
            {appointments.length > 0 ? (
              <List
                itemLayout='vertical'
                dataSource={appointments}
                renderItem={(item) => (
                  <List.Item
                    style={{
                      flexDirection: 'column', // 🔹 Mobil uchun elementlar ustma-ust
                      alignItems: 'flex-start',
                    }}
                  >
                    <List.Item.Meta
                      avatar={<Avatar icon={<UserOutlined />} />}
                      title={
                        <span style={{ fontWeight: 500 }}>
                          {item.patientName || 'Nomaʼlum bemor'}
                        </span>
                      }
                      description={
                        <>
                          <div style={{ marginBottom: 4 }}>
                            🩺 {item.doctorName || 'Nomaʼlum shifokor'} —{' '}
                            <Tag color='blue' style={{ marginRight: 0 }}>
                              {item.doctorSpecialization || '...'}
                            </Tag>
                          </div>
                          <div
                            style={{
                              color: '#666',
                              fontSize: 13,
                              wordBreak: 'break-word', // 🔹 Mobil uchun text o‘raladi
                            }}
                          >
                            📅 {item.visitDate || '-'} |{' '}
                            {item.message || 'Izohsiz'}
                          </div>
                        </>
                      }
                    />
                    <Tag
                      color={statusColor(item.status)}
                      style={{ marginTop: 8, alignSelf: 'flex-end' }}
                    >
                      {statusText(item.status)}
                    </Tag>
                  </List.Item>
                )}
              />
            ) : (
              <Empty description='Navbatlar mavjud emas' />
            )}
          </Card>
        </>
      )}
    </Content>
  )
}
