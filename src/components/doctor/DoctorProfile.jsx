import { useEffect, useState } from 'react'
import {
  Card,
  Avatar,
  Button,
  Modal,
  Form,
  Input,
  message,
  Row,
  Col,
  Divider,
} from 'antd'
import { useNavigate } from 'react-router-dom'
import { getCurrentUser } from '../../firebase/auth'
import { db } from '../../firebase/config'
import { doc, getDoc, updateDoc } from 'firebase/firestore'
import { EditOutlined, UserOutlined, LogoutOutlined } from '@ant-design/icons'

const { TextArea } = Input

export default function DoctorProfile() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [visible, setVisible] = useState(false)
  const [form] = Form.useForm()

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    try {
      const current = getCurrentUser()
      if (!current) {
        navigate('/login')
        return
      }
      const docSnap = await getDoc(doc(db, 'users', current.uid))
      if (docSnap.exists()) {
        setUser(docSnap.data())
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = () => {
    form.setFieldsValue(user)
    setVisible(true)
  }

  const handleSave = async (values) => {
    setLoading(true)
    try {
      const current = getCurrentUser()
      await updateDoc(doc(db, 'users', current.uid), {
        fullName: values.fullName,
        phone: values.phone,
        age: values.age,
        gender: values.gender,
        specialization: values.specialization,
        experience: values.experience,
      })
      setUser(values)
      message.success('Ma’lumotlar yangilandi!')
      setVisible(false)
    } catch (err) {
      message.error(err.message || 'Xatolik yuz berdi.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <div
      style={{
        padding: '16px',
        background: '#f5f5f5',
        minHeight: '100vh',
      }}
    >
      <Row justify="center">
        <Col xs={24} sm={22} md={18} lg={12} xl={10}>
          <Card
            loading={loading}
            title={
              <span style={{ fontSize: 22 }}>
                <UserOutlined /> Shifokor kabineti
              </span>
            }
            extra={
              <Button
                type="primary"
                icon={<EditOutlined />}
                onClick={handleEdit}
                size="middle"
              >
                Tahrirlash
              </Button>
            }
            bordered={false}
            style={{
              background: '#fff',
              borderRadius: 12,
              padding: '16px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
           
          >
            {/* Profil rasmi va ism */}
            <Row
              gutter={[12, 12]}
              align="middle"
              style={{
                marginBottom: 24,
                textAlign: 'center',
              }}
            >
              <Col xs={24} sm={6} md={6}>
                <Avatar
                  size={80}
                  icon={<UserOutlined />}
                  src={user?.photoURL}
                  style={{
                    marginBottom: 8,
                  }}
                />
              </Col>
              <Col xs={24} sm={18} md={18}>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 600,
                    lineHeight: 1.3,
                  }}
                >
                  {user?.fullName}
                </div>
                <div style={{ color: '#666', fontSize: 14 }}>
                  {user?.email}
                </div>
              </Col>
            </Row>

            <Divider />

            {/* 1-qator */}
            <Row gutter={[12, 12]}>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>Telefon</div>
                <div style={{ fontSize: 16 }}>{user?.phone || '-'}</div>
              </Col>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>Mutaxassislik</div>
                <div style={{ fontSize: 16 }}>{user?.specialization || '-'}</div>
              </Col>
            </Row>

            <Divider />

            {/* 2-qator */}
            <Row gutter={[12, 12]}>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>Tajriba</div>
                <div style={{ fontSize: 16 }}>{user?.experience || '-'}</div>
              </Col>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>Yosh</div>
                <div style={{ fontSize: 16 }}>{user?.age || '-'}</div>
              </Col>
            </Row>

            <Divider />

            {/* 3-qator */}
            <Row gutter={[12, 12]}>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>Jins</div>
                <div style={{ fontSize: 16 }}>{user?.gender || '-'}</div>
              </Col>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>
                  Ro‘yxatdan o‘tgan
                </div>
                <div style={{ fontSize: 16 }}>
                  {user?.createdAt?.toDate?.().toLocaleDateString('uz-UZ') || '-'}
                </div>
              </Col>
            </Row>

            <Divider />

            {/* Logout tugmasi */}
            <Button
              block
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              style={{
                height: 44,
                fontSize: 15,
                borderRadius: 8,
              }}
            >
              Tizimdan chiqish
            </Button>
          </Card>
        </Col>
      </Row>

      {/* ===== Modal: Tahrirlash ===== */}
      <Modal
        title="Ma’lumotlarni tahrirlash"
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        centered
        width="90%"
        style={{
          maxWidth: 500,
          padding: 16,
        }}
        
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSave}
          autoComplete="off"
        >
          <Form.Item
            label="F.I.SH"
            name="fullName"
            rules={[{ required: true }]}
          >
            <Input placeholder="Ism Familya Sharifingiz" />
          </Form.Item>

          <Form.Item label="Telefon" name="phone" rules={[{ required: true }]}>
            <Input placeholder="+998 XX XXX XXXX" />
          </Form.Item>

          <Form.Item
            label="Mutaxassislik"
            name="specialization"
            rules={[{ required: true }]}
          >
            <Input placeholder="Cardiologist" />
          </Form.Item>

          <Form.Item
            label="Tajriba"
            name="experience"
            rules={[{ required: true }]}
          >
            <Input placeholder="5 years" />
          </Form.Item>

          <Form.Item label="Yosh" name="age" rules={[{ required: true }]}>
            <Input placeholder="35" type="number" />
          </Form.Item>

          <Form.Item label="Jins" name="gender" rules={[{ required: true }]}>
            <Input placeholder="male / female" />
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{
                height: 44,
                fontSize: 15,
                borderRadius: 8,
              }}
            >
              Saqlash
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
