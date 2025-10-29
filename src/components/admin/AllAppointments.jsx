import { useEffect, useState } from "react"
import {
  Layout,
  Card,
  List,
  Avatar,
  Tag,
  Empty,
  Input,
  Row,
  Col,
  message,
  Spin,
  Typography,
} from "antd"
import { collection, getDocs, orderBy, query } from "firebase/firestore"
import { db } from "../../firebase/config"
import { UserOutlined, SearchOutlined } from "@ant-design/icons"

const { Content } = Layout
const { Title, Text } = Typography

export default function AllAppointments() {
  const [appointments, setAppointments] = useState([])
  const [filteredAppointments, setFilteredAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => {
    loadAppointments()
  }, [])

  // 🔹 Ma'lumotlarni yuklash
  const loadAppointments = async () => {
    try {
      setLoading(true)
      const q = query(collection(db, "appointments"), orderBy("createdAt", "desc"))
      const snap = await getDocs(q)
      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }))
      setAppointments(data)
      setFilteredAppointments(data)
    } catch (err) {
      console.error("Navbatlarni yuklashda xatolik:", err)
      message.error("Navbatlarni yuklashda xatolik yuz berdi.")
    } finally {
      setLoading(false)
    }
  }

  // 🔍 Qidiruv logikasi
  useEffect(() => {
    if (!search.trim()) {
      setFilteredAppointments(appointments)
    } else {
      const lower = search.toLowerCase()
      const filtered = appointments.filter(
        (a) =>
          a.patientName?.toLowerCase().includes(lower) ||
          a.doctorName?.toLowerCase().includes(lower) ||
          a.doctorSpecialization?.toLowerCase().includes(lower) ||
          a.status?.toLowerCase().includes(lower)
      )
      setFilteredAppointments(filtered)
    }
  }, [search, appointments])

  // 🔸 Status ranglari
  const statusColor = (status) => {
    switch (status) {
      case "pending":
        return "orange"
      case "accepted":
        return "green"
      case "rejected":
        return "red"
      default:
        return "default"
    }
  }

  const statusText = (status) => {
    switch (status) {
      case "pending":
        return "Kutilmoqda"
      case "accepted":
        return "Qabul qilindi"
      case "rejected":
        return "Rad etildi"
      default:
        return status
    }
  }

  return (
    <Content
      style={{
        padding: "16px",
        backgroundColor: "#f5f6fa",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header va qidiruv responsive */}
      <Row
        gutter={[16, 16]}
        align="middle"
        justify="space-between"
        style={{ marginBottom: 24 }}
      >
        <Col xs={24} sm={12}>
          <Title
            level={3}
            style={{
              margin: 0,
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            📋 Barcha navbatlar
          </Title>
        </Col>

        <Col xs={24} sm={12}>
          <Input
            placeholder="Bemor yoki shifokor bo‘yicha qidirish..."
            prefix={<SearchOutlined />}
            style={{
              width: "100%",
              borderRadius: 8,
              background: "white",
            }}
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </Col>
      </Row>

      {/* Asosiy qism */}
      {loading ? (
        <div
          style={{
            textAlign: "center",
            marginTop: 80,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <Spin size="large" tip="Yuklanmoqda..." />
        </div>
      ) : (
        <Card
          bordered={false}
          style={{
            borderRadius: 12,
            boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
            background: "white",
          }}
        >
          {filteredAppointments.length > 0 ? (
            <List
              itemLayout="vertical"
              dataSource={filteredAppointments}
              renderItem={(item) => (
                <List.Item
                  style={{
                    flexWrap: "wrap",
                    borderBottom: "1px solid #f0f0f0",
                    padding: "12px 0",
                  }}
                >
                  <List.Item.Meta
                    avatar={<Avatar size={48} icon={<UserOutlined />} />}
                    title={
                      <Text strong style={{ fontSize: 16 }}>
                        {item.patientName || "Nomaʼlum bemor"}
                      </Text>
                    }
                    description={
                      <>
                        <div style={{ marginTop: 4 }}>
                          🩺 {item.doctorName || "Nomaʼlum shifokor"} —{" "}
                          <Tag color="blue">
                            {item.doctorSpecialization || "..."}
                          </Tag>
                        </div>
                        <div style={{ color: "#666", fontSize: 13, marginTop: 4 }}>
                          📅 {item.visitDate || "-"} |{" "}
                          {item.message || "Izohsiz"}
                        </div>
                      </>
                    }
                  />
                  <Tag
                    color={statusColor(item.status)}
                    style={{
                      fontSize: 13,
                      padding: "4px 10px",
                      borderRadius: 6,
                      marginTop: 8,
                    }}
                  >
                    {statusText(item.status)}
                  </Tag>
                </List.Item>
              )}
            />
          ) : (
            <Empty description="Hech qanday navbat topilmadi" style={{ margin: "40px 0" }} />
          )}
        </Card>
      )}
    </Content>
  )
}
