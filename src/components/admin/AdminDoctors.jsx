import { useEffect, useState } from 'react'
import {
  Card,
  Button,
  Modal,
  Form,
  Input,
  message,
  Row,
  Col,
  Popconfirm,
  Spin,
  Select,
} from 'antd'
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  MailOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { db, auth } from '../../firebase/config'
import {
  collection,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
} from 'firebase/firestore'
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth'

const { Option } = Select

export default function AdminDoctors() {
  const navigate = useNavigate()
  const [doctors, setDoctors] = useState([])
  const [filteredDoctors, setFilteredDoctors] = useState([])
  const [visible, setVisible] = useState(false)
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [loading, setLoading] = useState(false)
  const [listLoading, setListLoading] = useState(false)
  const [form] = Form.useForm()
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadDoctors()
  }, [])

  useEffect(() => {
    if (!search.trim()) {
      setFilteredDoctors(doctors)
    } else {
      const lowerSearch = search.toLowerCase()
      const filtered = doctors.filter(
        (doctor) =>
          doctor.fullName?.toLowerCase().includes(lowerSearch) ||
          doctor.specialization?.toLowerCase().includes(lowerSearch) ||
          doctor.email?.toLowerCase().includes(lowerSearch)
      )
      setFilteredDoctors(filtered)
    }
  }, [search, doctors])

  const loadDoctors = async () => {
    setListLoading(true)
    try {
      const doctorsQuery = query(
        collection(db, 'users'),
        where('role', '==', 'doctor')
      )
      const snap = await getDocs(doctorsQuery)
      const doctorList = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setDoctors(doctorList)
      setFilteredDoctors(doctorList)
    } catch (error) {
      console.error('Shifokorlarni yuklashda xatolik:', error)
      message.error('Shifokorlar ro‘yxatini yuklashda xatolik yuz berdi.')
    } finally {
      setListLoading(false)
    }
  }

  const handleOpen = (doctor = null) => {
    setEditingDoctor(doctor)
    setVisible(true)
    if (doctor) form.setFieldsValue(doctor)
    else form.resetFields()
  }

  const handleClose = () => {
    setVisible(false)
    setEditingDoctor(null)
    form.resetFields()
  }

  const handleSendResetEmail = async (email) => {
    try {
      await sendPasswordResetEmail(auth, email)
      message.success(`Parolni tiklash havolasi ${email} manziliga yuborildi!`)
    } catch (err) {
      console.error('Parolni tiklashda xatolik:', err)
      message.error('Parolni tiklash havolasini yuborishda xatolik: ' + err.message)
    }
  }

  const handleSubmit = async (values) => {
    setLoading(true)
    try {
      if (editingDoctor) {
        const { email, password, ...updateValues } = values
        const docRef = doc(db, 'users', editingDoctor.id)
        await updateDoc(docRef, updateValues)
        message.success('Shifokor maʼlumotlari yangilandi!')
      } else {
        const { email, ...profile } = values
        const tempPassword = Math.random().toString(36).slice(-8)
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          email,
          tempPassword
        )
        const uid = userCredential.user.uid
        const newDoctor = {
          role: 'doctor',
          email,
          ...profile,
          createdAt: new Date().toISOString(),
        }
        await setDoc(doc(db, 'users', uid), newDoctor)
        await handleSendResetEmail(email)
      }

      await loadDoctors()
      handleClose()
    } catch (err) {
      console.error('Saqlashda xatolik:', err)
      let errorMessage = 'Xatolik yuz berdi.'
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'Bu email allaqachon ro‘yxatdan o‘tgan.'
      } else {
        errorMessage += ' ' + err.message
      }
      message.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (doctor) => {
    setLoading(true)
    try {
      await deleteDoc(doc(db, 'users', doctor.id))
      message.success('Shifokor muvaffaqiyatli o‘chirildi!')
      loadDoctors()
    } catch (err) {
      console.error('O‘chirishda xatolik:', err)
      message.error('O‘chirishda xatolik yuz berdi: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', padding: '24px' }}>
      {/* --- HEADER QISMI --- */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <span style={{ fontSize: 22, fontWeight: '600' }}>👨‍⚕️ Shifokorlar ro‘yxati</span>
        <Input
          placeholder="Ism, mutaxassislik yoki email bo‘yicha qidirish..."
          prefix={<SearchOutlined />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 300, borderRadius: 6 }}
          allowClear
        />
      </div>

      {/* --- SHIFOKORLAR RO‘YXATI --- */}
      <Spin spinning={listLoading}>
        <Row gutter={[16, 16]}>
          {filteredDoctors.length > 0 ? (
            filteredDoctors.map((doctor) => (
              <Col xs={24} sm={12} md={12} lg={8} xl={6} key={doctor.id}>
                <Card
                  title={doctor.fullName || 'Nomaʼlum'}
                  bordered={false}
                  style={{
                    borderRadius: 10,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                    minHeight: '100%',
                  }}
                  headStyle={{ textAlign: 'center' }}
                  extra={
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Button
                        icon={<MailOutlined />}
                        onClick={() => handleSendResetEmail(doctor.email)}
                        size="small"
                      />
                      <Button
                        icon={<EditOutlined />}
                        onClick={() => handleOpen(doctor)}
                        size="small"
                      />
                      <Popconfirm
                        title="Haqiqatan ham o‘chirasizmi?"
                        onConfirm={() => handleDelete(doctor)}
                        okText="Ha, o‘chirilsin"
                        cancelText="Yo‘q"
                        okButtonProps={{ danger: true }}
                      >
                        <Button
                          danger
                          icon={<DeleteOutlined />}
                          size="small"
                          loading={loading}
                        />
                      </Popconfirm>
                    </div>
                  }
                >
                  <p><strong>Mutaxassisligi:</strong> {doctor.specialization || '-'}</p>
                  <p><strong>Tajriba:</strong> {doctor.experience || '-'}</p>
                  <p><strong>Jins:</strong> {doctor.gender || '-'}</p>
                  <p><strong>Yosh:</strong> {doctor.age || '-'}</p>
                  <p><strong>Email:</strong> {doctor.email}</p>
                  <p><strong>Telefon:</strong> {doctor.phone || '-'}</p>
                </Card>
              </Col>
            ))
          ) : (
            <p style={{ textAlign: 'center', width: '100%', marginTop: 20, color: '#999' }}>
              🔍 Hech qanday shifokor topilmadi
            </p>
          )}
        </Row>
      </Spin>

      {/* --- YANGI SHIFOKOR QO‘SHISH TUGMASI --- */}
      <div style={{ position: 'fixed', bottom: 20, right: 20 }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => handleOpen()}
          size="large"
        >
          Yangi shifokor
        </Button>
      </div>

      {/* --- MODAL --- */}
      <Modal
        open={visible}
        onCancel={handleClose}
        footer={null}
        title={editingDoctor ? 'Shifokorni tahrirlash' : 'Yangi shifokor qo‘shish'}
        centered
        width={500}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="To‘liq ism"
            name="fullName"
            rules={[{ required: true, message: 'Iltimos, to‘liq ismini kiriting!' }]}
          >
            <Input placeholder="Masalan: Azizov Diyor" />
          </Form.Item>

          <Form.Item
            label="Mutaxassislik"
            name="specialization"
            rules={[{ required: true, message: 'Iltimos, mutaxassisligini kiriting!' }]}
          >
            <Input placeholder="Masalan: Kardiolog" />
          </Form.Item>

          <Form.Item
            label="Tajriba"
            name="experience"
            rules={[{ required: true, message: 'Iltimos, tajribasini kiriting!' }]}
          >
            <Input placeholder="Masalan: 5 yil" />
          </Form.Item>

          <Form.Item
            label="Jins"
            name="gender"
            rules={[{ required: true, message: 'Iltimos, jinsni tanlang!' }]}
          >
            <Select placeholder="Jinsni tanlang">
              <Option value="Erkak">Erkak</Option>
              <Option value="Ayol">Ayol</Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Yosh"
            name="age"
            rules={[
              { required: true, message: 'Iltimos, yoshni kiriting!' },
              { pattern: /^[0-9]+$/, message: 'Faqat raqam kiriting!' },
            ]}
          >
            <Input placeholder="Masalan: 35" />
          </Form.Item>

          <Form.Item label="Telefon raqami" name="phone">
            <Input placeholder="+998..." />
          </Form.Item>

          {!editingDoctor && (
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: 'Iltimos, emailni kiriting!' },
                { type: 'email', message: 'Yaroqli email manzilini kiriting!' },
              ]}
            >
              <Input placeholder="doctor@gmail.com" />
            </Form.Item>
          )}

          <Form.Item style={{ marginTop: 16 }}>
            <Button type="primary" htmlType="submit" loading={loading} block>
              {editingDoctor ? 'Yangilash' : 'Qo‘shish'}
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
