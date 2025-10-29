import { useEffect, useState } from 'react'
import {
  Card,
  List,
  Avatar,
  Button,
  Input,
  Row,
  Col,
  Tag,
  Empty,
  Typography,
} from 'antd'
import { db } from '../../firebase/config'
import { collection, query, where, getDocs } from 'firebase/firestore'
import {
  UserOutlined,
  CalendarOutlined,
  SearchOutlined,
  PhoneOutlined,
  ManOutlined,
  WomanOutlined,
} from '@ant-design/icons'
import AppointmentForm from './AppointmentForm'

const { Search } = Input
const { Title } = Typography

export default function DoctorList() {
  const [doctors, setDoctors] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchText, setSearchText] = useState('')

  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)

  // 🔹 Shifokorlarni yuklash (faqat role = doctor)
  useEffect(() => {
    loadDoctors()
  }, [])

  const loadDoctors = async () => {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'doctor'))
      const snap = await getDocs(q)
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setDoctors(list)
      setFiltered(list)
    } catch (err) {
      console.error('Shifokorlarni yuklashda xatolik:', err)
    } finally {
      setLoading(false)
    }
  }

  // 🔹 Qidiruv
  const onSearch = (value) => {
    const lower = value.toLowerCase()
    const res = doctors.filter(
      (d) =>
        d.fullName?.toLowerCase().includes(lower) ||
        d.email?.toLowerCase().includes(lower) ||
        d.specialization?.toLowerCase().includes(lower) ||
        d.experience?.toLowerCase().includes(lower) ||
        d.phone?.toLowerCase().includes(lower) ||
        d.gender?.toLowerCase().includes(lower)
    )
    setFiltered(res)
    setSearchText(value)
  }

  // 🔹 Navbat olish (modali ochish)
  const handleBook = (doctor) => {
    setSelectedDoctor(doctor)
    setModalOpen(true)
  }

  return (
    <div
      style={{
        padding: '16px',
        background: '#f9fafb',
        minHeight: 'calc(100vh - 64px)',
      }}
    >
      {/* ===== Sarlavha va qidiruv ===== */}
      <Row
        gutter={[16, 16]}
        style={{ marginBottom: 24 }}
        align='middle'
        justify='space-between'
      >
        <Col xs={24} sm={12}>
          <Title
            level={3}
            style={{
              margin: 0,
              textAlign: 'left',
              fontSize: '1.5rem',
            }}
          >
            Shifokorlar ro‘yxati
          </Title>
        </Col>
        <Col xs={24} sm={12} style={{ textAlign: 'right' }}>
          <Search
            placeholder='Ism, mutaxassislik, tajriba, telefon, jins bo‘yicha qidiruv'
            allowClear
            enterButton={<SearchOutlined />}
            size='large'
            value={searchText}
            onChange={(e) => onSearch(e.target.value)}
            style={{
              width: '100%',
              maxWidth: 400,
            }}
          />
        </Col>
      </Row>

      {/* ===== Shifokor kartalari ===== */}
      <List
        grid={{
          gutter: 16,
          xs: 1, // 📱 Telefon: 1 ustun
          sm: 2, // 📲 Planshet: 2 ustun
          md: 3, // 💻 Laptop: 3 ustun
          lg: 4, // 🖥️ Katta ekran: 4 ustun
          xl: 4,
        }}
        loading={loading}
        dataSource={filtered}
        locale={{
          emptyText: <Empty description='Shifokor topilmadi' />,
        }}
        renderItem={(doc) => (
          <List.Item>
            <Card
              hoverable
              style={{
                borderRadius: 12,
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
              }}
              cover={
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 16,
                    background: '#fff',
                  }}
                >
                  <Avatar
                    size={80}
                    icon={<UserOutlined />}
                    src={doc.photoURL}
                  />
                </div>
              }
              actions={[
                <Button
                  type='primary'
                  icon={<CalendarOutlined />}
                  onClick={() => handleBook(doc)}
                  block
                  style={{ borderRadius: 6 }}
                >
                  Navbat olish
                </Button>,
              ]}
            >
              <Card.Meta
                title={
                  <span style={{ fontSize: 16, fontWeight: 500 }}>
                    {doc.fullName}
                  </span>
                }
                description={
                  <div style={{ fontSize: 13, lineHeight: 1.6 }}>
                    <Tag color='blue'>{doc.specialization}</Tag>
                    <div style={{ marginTop: 6 }}>
                      Tajriba: <strong>{doc.experience}</strong>
                    </div>
                    <div style={{ marginTop: 4 }}>
                      <PhoneOutlined /> {doc.phone}
                    </div>
                    <div style={{ marginTop: 4 }}>
                      {doc.gender === 'male' ? (
                        <ManOutlined />
                      ) : (
                        <WomanOutlined />
                      )}{' '}
                      {doc.gender}
                    </div>
                    <div style={{ marginTop: 4, color: '#999' }}>
                      Yoshi: {doc.age || '-'}
                    </div>
                  </div>
                }
              />
            </Card>
          </List.Item>
        )}
      />

      {/* ===== Navbat olish modali ===== */}
      <AppointmentForm
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        doctor={selectedDoctor}
      />
    </div>
  )
}
