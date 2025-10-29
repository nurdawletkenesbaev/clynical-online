import { Form, Input, Button, Card, Select, message, Modal } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../firebase/auth'

const { Option } = Select

export default function Register() {
  const navigate = useNavigate()

  const onFinish = async ({ fullName, email, password, role }) => {
    try {
      // ✅ To‘g‘ri parametrlar yuborilmoqda
      const user = await registerUser({ fullName, email, password, role })

      message.success(
        'Ro‘yxatdan o‘tish muvaffaqiyatli! Tizimga kirish amalga oshirildi.'
      )

      // role bo‘yicha yo‘naltirish
      if (role === 'admin') navigate('/admin')
      else if (role === 'doctor') navigate('/doctor')
      else navigate('/patient')
    } catch (error) {
      Modal.error({
        title: 'Ro‘yxatdan o‘tishda xatolik',
        content:
          error.message || 'Noma’lum xato. Iltimos, qayta urinib ko‘ring.',
        okText: 'Yopish',
      })
      message.error('Xatolik yuz berdi, qayta urinib ko‘ring.', 1)
    }
  }

  return (
    <div className='flex justify-center items-center min-h-screen bg-gray-100'>
      <Card
        title='Ro‘yxatdan o‘tish'
        className='w-[400px] shadow-lg rounded-2xl'
      >
        <Form layout='vertical' onFinish={onFinish} autoComplete='off'>
          {/* FULL NAME */}
          <Form.Item
            label='To‘liq ism'
            name='fullName'
            rules={[
              {
                required: true,
                message: 'Iltimos, to‘liq ismingizni kiriting!',
              },
            ]}
          >
            <Input placeholder='Ismingiz va familiyangiz' />
          </Form.Item>

          {/* EMAIL */}
          <Form.Item
            label='Email'
            name='email'
            rules={[
              { required: true, message: 'Emailni kiriting!' },
              { type: 'email', message: 'Email formati noto‘g‘ri!' },
            ]}
          >
            <Input placeholder='example@mail.com' />
          </Form.Item>

          {/* PASSWORD */}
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
            hasFeedback
          >
            <Input.Password placeholder='••••••••' />
          </Form.Item>

          {/* ROLE */}
          <Form.Item
            label='Rolingizni tanlang'
            name='role'
            rules={[{ required: true, message: 'Rolni tanlang!' }]}
          >
            <Select placeholder='Tanlang'>
              <Option value='patient'>Bemor</Option>
              {/* <Option value='admin'>Admin</Option> */}
            </Select>
          </Form.Item>

          {/* SUBMIT */}
          <Form.Item>
            <Button type='primary' htmlType='submit' block>
              Ro‘yxatdan o‘tish
            </Button>
          </Form.Item>

          {/* LINK */}
          <div className='text-center mt-3'>
            Allaqachon akkount bormi? <Link to='/login'>Kirish</Link>
          </div>
        </Form>
      </Card>
    </div>
  )
}
