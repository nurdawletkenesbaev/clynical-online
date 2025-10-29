import { doc, getDoc } from 'firebase/firestore'
import { db } from './config'

// Foydalanuvchi rolini olish
export async function getUserRole(uid) {
  try {
    const ref = doc(db, 'users', uid)
    const snap = await getDoc(ref)

    if (snap.exists()) {
      console.log('🟢 getUserRole:', snap.data())
      return snap.data().role
    } else {
      console.warn('⚠️ Bunday foydalanuvchi topilmadi:', uid)
      return null
    }
  } catch (error) {
    console.error('❌ getUserRole xatolik:', error)
    return null
  }
}