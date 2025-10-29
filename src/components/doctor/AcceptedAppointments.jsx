import { useEffect, useState } from 'react'
import { Card, List, Avatar, Tag, Empty, Row, Col, Layout } from 'antd'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../../firebase/auth'
import { db } from '../../firebase/config'
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore'
import {
  CalendarOutlined,
  UserOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'

const { Content } = Layout

export default function AcceptedAppointments() {
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAccepted()
  }, [])

  const loadAccepted = async () => {
    try {
      const current = getCurrentUser()
      if (!current) {
        navigate('/login')
        return
      }

      const now = new Date().toISOString() // hozirgi vaqt

      const q = query(
        collection(db, 'appointments'),
        where('doctorId', '==', current.uid),
        where('status', '==', 'accepted'),
        where('visitDate', '>=', now.slice(0, 10)) // bugungi va keyingi kunlar
      )
      const snap = await getDocs(q)
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setAppointments(list)
    } catch (err) {
      console.error('Qabullarni yuklashda xatolik:', err)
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
    <div style={{ padding: 24, background: '#f5f5f5', minHeight: '100vh' }}>
      <Row justify='center'>
        <Col xs={24} sm={22} md={20} lg={18} xl={16}>
          <Card
            title={
              <span style={{ fontSize: 24 }}>
                <CheckCircleOutlined /> Qabul qilingan navbatlar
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
                emptyText: (
                  <Empty description='Qabul qilingan navbatlar topilmadi' />
                ),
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
                        {item.patientName}
                      </div>
                      <div style={{ color: '#666' }}>
                        {item.visitDate}
                      </div>
                      <div
                        style={{ marginTop: 4, fontSize: 13, color: '#666' }}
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
