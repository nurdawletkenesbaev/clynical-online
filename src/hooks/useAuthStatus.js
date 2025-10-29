import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase/config";

export const useAuthStatus = () => {
  const [user, setUser] = useState(null);        // hozirgi foydalanuvchi
  const [loading, setLoading] = useState(true);  // yuklanish holati

  useEffect(() => {
    // Firebase dan holatni kuzatish
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Component o‘chirilganda obunani bekor qilish
    return unsubscribe;
  }, []);

  return { user, loading };
};