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

export default function PatientProfile() {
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
      <Row justify='center'>
        <Col xs={24} sm={22} md={18} lg={12} xl={10}>
          <Card
            loading={loading}
            title={
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <UserOutlined />
                <span style={{ fontSize: 20 }}>Shaxsiy kabinet</span>
              </div>
            }
            extra={
              <Button
                type='primary'
                icon={<EditOutlined />}
                onClick={handleEdit}
                size='middle'
              >
                Tahrirlash
              </Button>
            }
            bordered={false}
            style={{
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              width: '100%',
            }}
          >
            {/* Profil rasmi va ism qismi */}
            <Row
              gutter={[16, 16]}
              align='middle'
              justify='center'
              style={{
                marginBottom: 24,
                textAlign: 'center',
              }}
            >
              <Col xs={24} sm={6} md={8} lg={6}>
                <Avatar
                  size={90}
                  icon={<UserOutlined />}
                  src={user?.photoURL}
                />
              </Col>
              <Col xs={24} sm={18} md={16} lg={18}>
                <div
                  style={{
                    fontSize: 20,
                    fontWeight: 500,
                    wordBreak: 'break-word',
                  }}
                >
                  {user?.fullName}
                </div>
                <div style={{ color: '#666', fontSize: 14 }}>{user?.email}</div>
              </Col>
            </Row>

            <Divider />

            {/* Asosiy ma’lumotlar */}
            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>Telefon</div>
                <div style={{ fontSize: 16 }}>{user?.phone || '-'}</div>
              </Col>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>Jins</div>
                <div style={{ fontSize: 16 }}>{user?.gender || '-'}</div>
              </Col>
            </Row>

            <Divider />

            <Row gutter={[16, 16]}>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>Yosh</div>
                <div style={{ fontSize: 16 }}>{user?.age || '-'}</div>
              </Col>
              <Col xs={24} sm={12}>
                <div style={{ fontSize: 14, color: '#666' }}>
                  Ro‘yxatdan o‘tgan sana
                </div>
                <div style={{ fontSize: 16 }}>
                  {user?.createdAt?.toDate?.().toLocaleDateString('uz-UZ') ||
                    '-'}
                </div>
              </Col>
            </Row>

            <Divider />

            <Button
              block
              icon={<LogoutOutlined />}
              onClick={handleLogout}
              size='large'
            >
              Tizimdan chiqish
            </Button>
          </Card>
        </Col>
      </Row>

      {/* ===== Modal: Tahrirlash ===== */}
      <Modal
        title='Ma’lumotlarni tahrirlash'
        open={visible}
        onCancel={() => setVisible(false)}
        footer={null}
        centered
        width={window.innerWidth < 576 ? '90%' : 500}
      >
        <Form
          form={form}
          layout='vertical'
          onFinish={handleSave}
          autoComplete='off'
        >
          <Form.Item
            label='F.I.SH'
            name='fullName'
            rules={[{ required: true, message: 'Ismingizni kiriting' }]}
          >
            <Input placeholder='Ism Familya Sharifingiz' />
          </Form.Item>

          <Form.Item
            label='Telefon'
            name='phone'
            rules={[
              { required: true, message: 'Telefon raqamingizni kiriting' },
            ]}
          >
            <Input placeholder='+998 XX XXX XXXX' />
          </Form.Item>

          <Form.Item
            label='Yosh'
            name='age'
            rules={[{ required: true, message: 'Yoshingizni kiriting' }]}
          >
            <Input placeholder='21' type='number' />
          </Form.Item>

          <Form.Item
            label='Jins'
            name='gender'
            rules={[
              { required: true, message: 'Jinsni kiriting (male/female)' },
            ]}
          >
            <Input placeholder='male / female' />
          </Form.Item>

          <Form.Item>
            <Button type='primary' htmlType='submit' loading={loading} block>
              Saqlash
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
