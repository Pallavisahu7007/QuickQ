import React, { createContext, useEffect, useState } from 'react';
import { auth, db } from '../firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  const requestLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        if (auth.currentUser) {
          try {
            await updateDoc(doc(db, "users", auth.currentUser.uid), { 
              lastKnownLocation: coords,
              updatedAt: new Date().toISOString()
            });
          } catch (e) { console.error("Location sync failed:", e); }
        }
      },
      (err) => console.warn("Location denied:", err.message),
      { enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    let unsubDoc = null;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        requestLocation();
        unsubDoc = onSnapshot(doc(db, "users", currentUser.uid), (docSnap) => {
          if (docSnap.exists()) setUserData(docSnap.data());
          setLoading(false);
        }, () => setLoading(false));
      } else {
        setUserData(null);
        setUserLocation(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (unsubDoc) unsubDoc();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, userData, userLocation, requestLocation, loading }}>
      {!loading ? children : (
        <div className="h-screen w-full flex items-center justify-center bg-[#F8FAFC]">
           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
        </div>
      )}
    </AuthContext.Provider>
  );
};