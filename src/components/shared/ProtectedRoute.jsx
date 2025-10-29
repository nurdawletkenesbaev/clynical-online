// Yangi fayl: ProtectedRoute.js
import { Navigate, Outlet } from 'react-router-dom'

// AuthWrapper dan olingan user, role va loading state'larini prop sifatida qabul qiladi
export default function ProtectedRoute({ user, role, requiredRole }) {
  // 1. Yuklanish holati - bu yerda Spin ko'rsatilmaydi, u App.js da ko'rsatiladi.
  // Bu komponent faqat yo'naltirish uchun javobgar.

  // 2. Foydalanuvchi tizimga kirmagan
  if (!user) {
    // Agar foydalanuvchi yo'q bo'lsa, login sahifasiga yo'naltiramiz
    // return <Navigate to="/login" replace />;
  }

  // 3. Rolni tekshirish
  // Agar foydalanuvchining roli talab qilingan roliga mos kelmasa
  if (requiredRole && role !== requiredRole) {
    // Ruxsat yo'q sahifasiga yoki o'zining dashboardiga yo'naltiramiz
    // Masalan, /unauthorized sahifasiga yo'naltirish mumkin
    return <Navigate to={`/${role}/dashboard`} replace />
  }

  // 4. Barchasi to'g'ri - bolalarni (ichki route'larni) render qilamiz
  return <Outlet />
}
