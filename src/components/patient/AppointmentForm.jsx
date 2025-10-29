import React, { useState, useEffect } from 'react'
import { Modal, Form, Input, DatePicker, Button, message, Select } from 'antd'
import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import dayjs from 'dayjs'
import { db } from '../../firebase/config'
import { getCurrentUser } from '../../firebase/auth'

const { Option } = Select

export default function AppointmentForm({ visible, onClose, doctor }) {
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()
  const [currentUser, setCurrentUser] = useState(null)

  // 🔹 Foydalanuvchini olish (agar tizimga kirgan bo‘lsa)
  useEffect(() => {
    const fetchUser = async () => {
      const user = await getCurrentUser()
      setCurrentUser(user)
    }
    fetchUser()
  }, [])

  // 🔹 Ariza yuborish
  const handleSubmit = async (values) => {
    if (!doctor) return message.warning('Shifokor tanlanmagan!')

    setLoading(true)
    try {
      const {
        patientName,
        patientEmail,
        patientPhone,
        patientGender,
        patientAge,
        visitDate,
        messageText,
      } = values

      await addDoc(collection(db, 'appointments'), {
        doctorId: doctor.id,
        doctorName: doctor.fullName,
        doctorSpecialization: doctor.specialization,
        patientId: currentUser?.uid || null,
        patientName,
        patientEmail,
        patientPhone,
        patientGender,
        patientAge,
        message: messageText || `from ${patientName} to ${doctor.fullName}`,
        visitDate: visitDate.format('YYYY-MM-DD'),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      message.success('Arizangiz muvaffaqiyatli yuborildi!')
      form.resetFields()
      onClose()
    } catch (err) {
      console.error('Ariza yuborishda xatolik:', err)
      message.error('Ariza yuborishda xatolik yuz berdi.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title={doctor ? `${doctor.fullName} - Navbat olish` : 'Navbat olish'}
      open={visible}
      onCancel={onClose}
      footer={null}
      destroyOnClose
    >
      {!doctor ? (
        <p>Shifokor tanlanmagan.</p>
      ) : (
        <Form
          layout='vertical'
          form={form}
          onFinish={handleSubmit}
          style={{ marginTop: 8 }}
        >
          <Form.Item
            name='patientName'
            label='Ismingiz va familiyangiz'
            rules={[{ required: true, message: 'Ismingizni kiriting' }]}
          >
            <Input placeholder='Masalan: Ali Karimov' />
          </Form.Item>

          <Form.Item
            name='patientEmail'
            label='Elektron pochta'
            rules={[
              { required: true, message: 'Email kiriting' },
              { type: 'email', message: 'Email noto‘g‘ri formatda' },
            ]}
          >
            <Input placeholder='example@gmail.com' />
          </Form.Item>

          <Form.Item
            name='patientPhone'
            label='Telefon raqamingiz'
            rules={[
              { required: true, message: 'Telefon raqam kiriting' },
              {
                pattern: /^[0-9+\s-]{7,15}$/,
                message: 'Telefon raqam noto‘g‘ri formatda',
              },
            ]}
          >
            <Input placeholder='+998 90 123 45 67' />
          </Form.Item>

          <Form.Item
            name='patientGender'
            label='Jins'
            rules={[{ required: true, message: 'Jinsni tanlang' }]}
          >
            <Select placeholder='Jinsni tanlang'>
              <Option value='male'>Erkak</Option>
              <Option value='female'>Ayol</Option>
            </Select>
          </Form.Item>

          <Form.Item
            name='patientAge'
            label='Yosh'
            rules={[
              { required: true, message: 'Yoshingizni kiriting' },
              {
                pattern: /^[0-9]{1,3}$/,
                message: 'Faqat raqam kiriting',
              },
            ]}
          >
            <Input placeholder='Masalan: 21' />
          </Form.Item>

          <Form.Item
            name='visitDate'
            label='Qabul sanasi'
            rules={[{ required: true, message: 'Sanani tanlang' }]}
          >
            <DatePicker
              style={{ width: '100%' }}
              disabledDate={(current) =>
                current && current < dayjs().startOf('day')
              }
            />
          </Form.Item>

          <Form.Item name='messageText' label='Xabar'>
            <Input.TextArea
              placeholder='Masalan: bosh og‘rigi sababli tekshiruvga yozilmoqchiman'
              rows={3}
            />
          </Form.Item>

          <Form.Item>
            <Button
              type='primary'
              htmlType='submit'
              loading={loading}
              block
              style={{ borderRadius: 6 }}
            >
              Ariza yuborish
            </Button>
          </Form.Item>
        </Form>
      )}
    </Modal>
  )
}
