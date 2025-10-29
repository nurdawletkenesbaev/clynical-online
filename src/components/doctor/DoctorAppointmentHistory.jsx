import { useEffect, useState } from 'react'
import {
  Card,
  List,
  Avatar,
  Tag,
  Empty,
  Row,
  Col,
  Badge,
  Spin,
  Typography,
} from 'antd'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../../firebase/auth'
import { db } from '../../firebase/config'
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import {
  CalendarOutlined,
  UserOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'

const { Text } = Typography

export default function DoctorAppointmentHistory() {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [])

  const loadHistory = async () => {
    try {
      const current = getCurrentUser()
      if (!current) {
        navigate('/login')
        return
      }

      const q = query(
        collection(db, 'appointments'),
        where('doctorId', '==', current.uid),
        orderBy('createdAt', 'desc')
      )

      const snap = await getDocs(q)
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setAppointments(list)
    } catch (err) {
      console.error('Tarixni yuklashda xatolik:', err)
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

  const statusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <ClockCircleOutlined style={{ color: 'orange' }} />
      case 'accepted':
        return <CheckCircleOutlined style={{ color: 'green' }} />
      case 'rejected':
        return <CloseCircleOutlined style={{ color: 'red' }} />
      default:
        return null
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
    <div
      style={{
        padding: 12,
        background: '#f5f5f5',
        minHeight: '100vh',
      }}
    >
      <Row justify='center'>
        <Col xs={24} sm={22} md={20} lg={18} xl={14}>
          <Card
            title={
              <span style={{ fontSize: 20 }}>
                <CalendarOutlined /> Navbat tarixi
              </span>
            }
            bordered={false}
            style={{
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            {loading ? (
              <div style={{ textAlign: 'center', padding: 40 }}>
                <Spin size='large' />
              </div>
            ) : (
              <List
                itemLayout='vertical'
                dataSource={appointments}
                locale={{
                  emptyText: <Empty description='Navbatlar topilmadi' />,
                }}
                renderItem={(item) => (
                  <Card
                    key={item.id}
                    style={{
                      marginBottom: 16,
                      borderRadius: 10,
                      boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                      border: '1px solid #f0f0f0',
                    }}
                    bodyStyle={{
                      padding: '12px 14px',
                    }}
                  >
                    <Row
                      align='middle'
                      gutter={[10, 10]}
                      wrap
                      style={{ textAlign: 'left' }}
                    >
                      {/* Avatar qismi */}
                      <Col xs={6} sm={4} md={3} style={{ textAlign: 'center' }}>
                        <Avatar
                          size={64}
                          icon={<UserOutlined />}
                          style={{
                            backgroundColor: '#f0f0f0',
                            marginBottom: 8,
                          }}
                        />
                      </Col>

                      {/* Ma’lumotlar qismi */}
                      <Col xs={18} sm={16} md={16}>
                        <Text
                          style={{
                            fontSize: 16,
                            fontWeight: 500,
                            display: 'block',
                            marginBottom: 2,
                          }}
                        >
                          {item.doctorName || 'Noma’lum shifokor'}
                        </Text>
                        <Text
                          type='secondary'
                          style={{ fontSize: 13, display: 'block' }}
                        >
                          {item.visitDate}
                        </Text>

                        <Text
                          style={{
                            marginTop: 5,
                            fontSize: 13,
                            color: '#555',
                            display: 'block',
                            wordBreak: 'break-word',
                          }}
                        >
                          {item.message || 'Xabar yozilmagan'}
                        </Text>

                        <Text
                          type='secondary'
                          style={{
                            marginTop: 6,
                            fontSize: 12,
                            display: 'block',
                            color: '#888',
                          }}
                        >
                          Yuborilgan:{' '}
                          {item.createdAt
                            ?.toDate?.()
                            ?.toLocaleString('uz-UZ') || '-'}
                        </Text>
                      </Col>

                      {/* Status qismi */}
                      <Col
                        xs={24}
                        sm={24}
                        md={5}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          textAlign: 'center',
                        }}
                      >
                        <Badge count={statusIcon(item.status)} />
                        <Tag
                          color={statusColor(item.status)}
                          style={{
                            marginTop: 6,
                            fontSize: 13,
                            padding: '3px 10px',
                            borderRadius: 6,
                            width: 'fit-content',
                          }}
                        >
                          {statusText(item.status)}
                        </Tag>
                      </Col>
                    </Row>
                  </Card>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  )
}
