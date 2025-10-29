import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./config";

/**
 * 🟢 Ro‘yxatdan o‘tish
 */
export async function registerUser({
  fullName,
  email,
  password,
  phone = "",
  gender = "",
  role = "patient",
  age = "",
  specialization = "",
  experience = "",
}) {
  try {
    // 🔹 1. Foydalanuvchini Auth’da yaratish
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // 🔹 2. Firestore’da "users" kolleksiyasiga yozish
    const userData = {
      fullName,
      email,
      phone,
      gender,
      role,
      age,
      specialization,
      experience,
      createdAt: serverTimestamp(),
    };

    await setDoc(doc(db, "users", user.uid), userData);

    // 🔹 3. LocalStorage’ga saqlash
    localStorage.setItem(
      "user",
      JSON.stringify({ uid: user.uid, email, role, fullName })
    );

    return { uid: user.uid, ...userData };
  } catch (err) {
    console.error("❌ Ro‘yxatdan o‘tishda xatolik:", err);

    switch (err.code) {
      case "auth/email-already-in-use":
        throw new Error("Bu email allaqachon ro‘yxatdan o‘tgan.");
      case "auth/invalid-email":
        throw new Error("Email formati noto‘g‘ri.");
      case "auth/weak-password":
        throw new Error("Parol kamida 6 ta belgidan iborat bo‘lishi kerak.");
      default:
        throw new Error("Ro‘yxatdan o‘tishda xatolik: " + err.message);
    }
  }
}

/**
 * 🟡 Login qilish
 */
export const loginUser = async ({ email, password }) => {
  try {
    const res = await signInWithEmailAndPassword(auth, email, password);
    const userRef = doc(db, "users", res.user.uid);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) throw new Error("Foydalanuvchi ma’lumotlari topilmadi.");

    const userData = { uid: res.user.uid, ...userDoc.data() };

    // 🔹 LocalStorage’ga saqlash
    localStorage.setItem(
      "user",
      JSON.stringify({
        uid: res.user.uid,
        email: userData.email,
        role: userData.role,
        fullName: userData.fullName,
      })
    );

    return userData;
  } catch (err) {
    console.error("❌ Kirishda xatolik:", err);

    switch (err.code) {
      case "auth/invalid-credential":
        throw new Error("Email yoki parol noto‘g‘ri. Iltimos, qayta tekshiring.");
      case "auth/user-not-found":
        throw new Error("Foydalanuvchi topilmadi.");
      case "auth/wrong-password":
        throw new Error("Parol noto‘g‘ri.");
      case "auth/invalid-email":
        throw new Error("Email formati noto‘g‘ri.");
      default:
        throw new Error("Kirishda xatolik: " + err.message);
    }
  }
};

/**
 * 🔴 Tizimdan chiqish
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    localStorage.removeItem("user");
  } catch (err) {
    console.error("❌ Logoutda xatolik:", err);
  }
}

/**
 * 🟢 Hozirgi foydalanuvchini olish
 */
export function getCurrentUser() {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}
