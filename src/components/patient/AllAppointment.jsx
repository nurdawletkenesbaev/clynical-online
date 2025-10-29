import { useEffect, useState } from 'react'
import {
  Card,
  List,
  Avatar,
  Tag,
  Empty,
  Row,
  Col,
  Button,
  Badge,
  Divider,
} from 'antd'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../../firebase/auth'
import { db } from '../../firebase/config'
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import {
  CalendarOutlined,
  ClockCircleOutlined,
  UserOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  PhoneOutlined,
} from '@ant-design/icons'

const { Meta } = List

export default function AllAppointment() {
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
        where('patientId', '==', current.uid)
        // orderBy('createdAt', 'desc')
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
        return <ClockCircleOutlined />
      case 'accepted':
        return <CheckCircleOutlined />
      case 'rejected':
        return <CloseCircleOutlined />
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
    <div style={{ padding: 24, background: '#f5f5f5', minHeight: '100vh' }}>
      <Row justify='center'>
        <Col xs={24} sm={22} md={20} lg={18} xl={16}>
          <Card
            title={
              <span style={{ fontSize: 24 }}>
                <CalendarOutlined /> Navbat tarixi
              </span>
            }
            variant={false}
            style={{
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            <List
              loading={loading}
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
                    borderRadius: 8,
                    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
                  }}
                  bodyStyle={{ padding: 16 }}
                >
                  <Row align='middle' gutter={16}>
                    <Col>
                      <Avatar size={64} icon={<UserOutlined />} />
                    </Col>
                    <Col flex='auto'>
                      <div style={{ fontSize: 18, fontWeight: 500 }}>
                        {item.doctorName}
                      </div>
                      <div style={{ color: '#666' }}>{item.visitDate}</div>
                      <div
                        style={{ marginTop: 4, fontSize: 13, color: '#888' }}
                      >
                        {item.message || 'Xabar yozilmagan'}
                      </div>
                      <div
                        style={{ marginTop: 4, fontSize: 12, color: '#999' }}
                      >
                        Yuborilgan:{' '}
                        {item.createdAt?.toDate?.().toLocaleString('uz-UZ') ||
                          '-'}
                      </div>
                    </Col>
                    <Col>
                      {/* <Badge
                        count={statusIcon(item.status)}
                        style={{
                          backgroundColor: statusColor(item.status),
                          marginBottom: 4,
                        }}
                      /> */}
                      <Tag color={statusColor(item.status)}>
                        {statusText(item.status)}
                      </Tag>
                    </Col>
                  </Row>
                </Card>
              )}
            />
          </Card>
        </Col>
      </Row>
    </div>
  )
}
