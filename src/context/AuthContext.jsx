import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Watch for Login/Logout
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        // 2. If logged in, set up a REAL-TIME listener for their profile
        const userRef = doc(db, "users", user.uid);
        
        const unsubscribeSnapshot = onSnapshot(userRef, (docSnap) => {
          if (docSnap.exists()) {
            console.log("Real-time profile update:", docSnap.data());
            // Combine Auth data with Database Profile data
            setCurrentUser({ ...user, profile: docSnap.data() });
          } else {
            // User exists in Auth but not in Database yet
            setCurrentUser(user);
          }
          setLoading(false);
        });

        // Cleanup snapshot listener if user logs out
        return () => unsubscribeSnapshot();
      } else {
        setCurrentUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ currentUser, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);