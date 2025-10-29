import { useEffect, useState } from 'react'
import { Form, Input, Button, Card, message, Modal } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { loginUser } from '../firebase/auth'
import { auth } from '../firebase/config'
import { sendPasswordResetEmail } from 'firebase/auth'

export default function Login() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [resetModalVisible, setResetModalVisible] = useState(false)
  const [resetForm] = Form.useForm()

  // 🔹 Avtomatik kirish (agar oldin login bo‘lsa)
  useEffect(() => {
    const stored = localStorage.getItem('user')
    if (stored) {
      const { role } = JSON.parse(stored)
      if (role === 'admin') navigate('/admin', { replace: true })
      else if (role === 'doctor') navigate('/doctor', { replace: true })
      else navigate('/patient', { replace: true })
    }
  }, [navigate])

  // 🔹 Login
  const onFinish = async ({ email, password }) => {
    setLoading(true)
    try {
      const user = await loginUser({ email, password })

      if (!user || !user.role) {
        Modal.error({
          title: 'Kirishda xatolik',
          content:
            'Foydalanuvchi roli aniqlanmadi. Iltimos, admin bilan bog‘laning.',
          okText: 'Yopish',
        })
        return
      }

      localStorage.setItem(
        'user',
        JSON.stringify({ uid: user.uid, email: user.email, role: user.role })
      )
      message.success('Kirish muvaffaqiyatli!')

      if (user.role === 'admin') navigate('/admin', { replace: true })
      else if (user.role === 'doctor') navigate('/doctor', { replace: true })
      else navigate('/patient', { replace: true })
    } catch (error) {
      console.error('Login xatosi:', error)
      let errorMessage = 'Noma’lum xato. Iltimos, qayta urinib ko‘ring.'
      if (
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        errorMessage = 'Email yoki parol noto‘g‘ri.'
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Email formati noto‘g‘ri.'
      } else if (error.message) {
        errorMessage = error.message
      }

      Modal.error({
        title: 'Kirishda xatolik',
        content: errorMessage,
        okText: 'Yopish',
      })
    } finally {
      setLoading(false)
    }
  }

  // 🔹 Parolni tiklash
  const handlePasswordReset = async (values) => {
    setLoading(true)
    try {
      await sendPasswordResetEmail(auth, values.email)
      message.success(
        `Parolni tiklash havolasi ${values.email} manziliga yuborildi. Iltimos, emailingizni tekshiring.`
      )
      setResetModalVisible(false)
      resetForm.resetFields()
    } catch (error) {
      console.error('Parolni tiklash xatosi:', error)
      let errorMessage = 'Parolni tiklashda xatolik yuz berdi.'
      if (error.code === 'auth/user-not-found') {
        errorMessage =
          'Bu email bilan ro‘yxatdan o‘tgan foydalanuvchi topilmadi.'
      } else if (error.message) {
        errorMessage = error.message
      }
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f5f5f5',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        padding: '16px',
      }}
    >
      <Card
        title={
          <h2
            style={{
              textAlign: 'center',
              fontSize: 22,
              marginBottom: 0,
            }}
          >
            Kirish
          </h2>
        }
        style={{
          width: '100%',
          maxWidth: 400,
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          borderRadius: 12,
          background: '#fff',
        }}
      >
        <Form layout='vertical' onFinish={onFinish} autoComplete='off'>
          <Form.Item
            label='Email'
            name='email'
            rules={[
              { required: true, message: 'Emailni kiriting!' },
              { type: 'email', message: 'Email formati noto‘g‘ri!' },
            ]}
          >
            <Input
              placeholder='example@mail.com'
              size='large'
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          <Form.Item
            label='Parol'
            name='password'
            rules={[
              { required: true, message: 'Parolni kiriting!' },
              {
                min: 6,
                message: 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak!',
              },
            ]}
          >
            <Input.Password
              placeholder='••••••••'
              size='large'
              style={{ borderRadius: 8 }}
            />
          </Form.Item>

          {/* 🔹 Parolni unutdingizmi */}
          <div
            style={{
              textAlign: 'right',
              marginBottom: 16,
            }}
          >
            <Button
              type='link'
              onClick={() => setResetModalVisible(true)}
              style={{
                padding: 0,
                fontSize: 14,
              }}
            >
              Parolni unutdingizmi?
            </Button>
          </div>

          <Button
            type='primary'
            htmlType='submit'
            loading={loading}
            block
            size='large'
            style={{
              borderRadius: 8,
            }}
          >
            Kirish
          </Button>

          <div
            style={{
              textAlign: 'center',
              marginTop: 16,
              fontSize: 14,
            }}
          >
            Akkount yo‘qmi? <Link to='/register'>Ro‘yxatdan o‘tish</Link>
          </div>
        </Form>
      </Card>

      {/* 🔹 Parolni tiklash Modali */}
      <Modal
        title='Parolni tiklash'
        open={resetModalVisible}
        onCancel={() => setResetModalVisible(false)}
        footer={null}
        centered
        width={window.innerWidth < 576 ? '90%' : 400}
      >
        <p style={{ marginBottom: 16, fontSize: 14 }}>
          Parolni tiklash havolasini olish uchun emailingizni kiriting.
        </p>
        <Form form={resetForm} layout='vertical' onFinish={handlePasswordReset}>
          <Form.Item
            label='Email'
            name='email'
            rules={[
              { required: true, message: 'Emailni kiriting!' },
              { type: 'email', message: 'Yaroqli email manzilini kiriting!' },
            ]}
          >
            <Input placeholder='example@mail.com' size='large' />
          </Form.Item>
          <Form.Item>
            <Button
              type='primary'
              htmlType='submit'
              loading={loading}
              block
              size='large'
              style={{ borderRadius: 8 }}
            >
              Havolani yuborish
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
