import { useEffect, useState } from 'react'
import {
  Card,
  List,
  Avatar,
  Button,
  Empty,
  Row,
  Col,
  Modal,
  message,
  Space,
} from 'antd'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../../firebase/auth'
import { db } from '../../firebase/config'
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from 'firebase/firestore'
import {
  UserOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons'

const { confirm } = Modal

export default function DoctorRequests() {
  const navigate = useNavigate()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRequests()
  }, [])

  const loadRequests = async () => {
    try {
      const current = getCurrentUser()
      if (!current) {
        navigate('/login')
        return
      }

      const q = query(
        collection(db, 'appointments'),
        where('doctorId', '==', current.uid),
        where('status', '==', 'pending')
      )
      const snap = await getDocs(q)
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setRequests(list)
    } catch (err) {
      console.error('So‘rovlar yuklashda xatolik:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAccept = (item) => {
    confirm({
      title: 'Qabul qilmoqchimisiz?',
      content: `${item.patientName} — ${item.visitDate}`,
      onOk: async () => {
        try {
          await updateDoc(doc(db, 'appointments', item.id), {
            status: 'accepted',
            updatedAt: new Date(),
          })
          message.success('Qabul qilindi!')
          loadRequests()
        } catch (err) {
          message.error(err.message || 'Xatolik yuz berdi.')
        }
      },
    })
  }

  const handleReject = (item) => {
    confirm({
      title: 'Rad etmoqchimisiz?',
      content: `${item.patientName} — ${item.date} ${item.time}`,
      onOk: async () => {
        try {
          await updateDoc(doc(db, 'appointments', item.id), {
            status: 'rejected',
            updatedAt: new Date(),
          })
          message.success('Rad etildi!')
          loadRequests()
        } catch (err) {
          message.error(err.message || 'Xatolik yuz berdi.')
        }
      },
    })
  }

  return (
    <div
      style={{
        padding: '16px',
        background: '#f5f5f5',
        minHeight: '100vh',
      }}
    >
      <Row justify='center'>
        <Col xs={24} sm={22} md={20} lg={18} xl={16}>
          <Card
            title={
              <span style={{ fontSize: 20, fontWeight: 600 }}>
                <ClockCircleOutlined style={{ marginRight: 8 }} />
                Yangi navbatlar
              </span>
            }
            bordered={false}
            style={{
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            <List
              loading={loading}
              itemLayout='vertical'
              dataSource={requests}
              locale={{
                emptyText: <Empty description='Yangi navbatlar topilmadi' />,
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
                  bodyStyle={{ padding: '16px' }}
                >
                  <Row gutter={[16, 16]} align='middle'>
                    {/* Avatar */}
                    <Col xs={24} sm={4} md={3} style={{ textAlign: 'center' }}>
                      <Avatar size={64} icon={<UserOutlined />} />
                    </Col>

                    {/* Ma’lumotlar */}
                    <Col xs={24} sm={12} md={14}>
                      <div style={{ fontSize: 17, fontWeight: 500 }}>
                        {item.patientName}
                      </div>
                      <div style={{ color: '#666' }}>{item.visitDate}</div>
                      <div
                        style={{
                          marginTop: 6,
                          fontSize: 13,
                          color: '#666',
                          wordBreak: 'break-word',
                        }}
                      >
                        {item.message || 'Xabar yozilmagan'}
                      </div>
                      <div
                        style={{
                          marginTop: 4,
                          fontSize: 12,
                          color: '#999',
                        }}
                      >
                        Yuborilgan:{' '}
                        {item.createdAt?.toDate?.().toLocaleString('uz-UZ') ||
                          '-'}
                      </div>
                    </Col>

                    {/* Tugmalar */}
                    <Col
                      xs={24}
                      sm={8}
                      md={7}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <Button
                        type='primary'
                        icon={<CheckCircleOutlined />}
                        onClick={() => handleAccept(item)}
                        style={{ width: '100%' }}
                      >
                        Qabul qilish
                      </Button>
                      <Button
                        danger
                        icon={<CloseCircleOutlined />}
                        onClick={() => handleReject(item)}
                        style={{ width: '100%' }}
                      >
                        Rad etish
                      </Button>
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
