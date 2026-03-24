import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Camera, ChevronRight, CheckCircle, Loader2, Plus } from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { updateProfile, onAuthStateChanged } from 'firebase/auth';
import toast from 'react-hot-toast';

const CreateProfile = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [locationData, setLocationData] = useState(null); // Stores lat/lng
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(auth.currentUser?.photoURL || null);
  const [formData, setFormData] = useState({ 
    fullName: auth.currentUser?.displayName || '', 
    phone: auth.currentUser?.phoneNumber || '' 
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setFormData({ fullName: user.displayName || '', phone: user.phoneNumber || '' });
        setImagePreview(user.photoURL || null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.size < 2 * 1024 * 1024) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    } else {
      toast.error("Image too large (Max 2MB)");
    }
  };

  // --- REAL-TIME LOCATION PERMISSION ---
  const requestLocation = () => {
    if (!("geolocation" in navigator)) {
      return toast.error("Browser does not support location");
    }

    toast.loading("Fetching precise location...", { id: 'loc' });
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocationData({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        toast.success("Location Synced!", { id: 'loc' });
      },
      (error) => {
        toast.error("Location denied. Please enable it in settings.", { id: 'loc' });
      },
      { enableHighAccuracy: true }
    );
  };

  const handleFinish = async (e) => {
    e.preventDefault();
    if (!locationData) return toast.error("Location permission is mandatory for QuickQ");

    setLoading(true);
    try {
      const user = auth.currentUser;
      let finalPhotoURL = user.photoURL || "";

      if (imageFile) {
        const storage = getStorage();
        const fileRef = ref(storage, `profiles/${user.uid}`);
        await uploadBytes(fileRef, imageFile);
        finalPhotoURL = await getDownloadURL(fileRef);
      }

      await updateProfile(user, { 
        displayName: formData.fullName, 
        photoURL: finalPhotoURL 
      });

      // --- SAVE COORDINATES FOR BOOKING LOGIC ---
      const userRef = doc(db, "users", user.uid);
      await setDoc(userRef, {
        fullName: formData.fullName,
        phoneNumber: formData.phone,
        photoURL: finalPhotoURL,
        location: {
          lat: locationData.lat,
          lng: locationData.lng
        },
        profileCompleted: true,
        updatedAt: new Date().toISOString()
      }, { merge: true });

      toast.success("Profile & Area Synced!");
      navigate('/dashboard');
    } catch (error) {
      toast.error("Setup failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100dvh-80px)] w-full flex flex-col items-center bg-[#F8FAFC] p-6 overflow-hidden">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        
        <div className="text-center mb-8">
          <img src="/QL.png" alt="Logo" className="h-16 mx-auto mb-2" />
          <h1 className="text-2xl font-black text-slate-800">Area & Profile Setup</h1>
          <p className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-tight">Syncing your area for nearby tokens</p>
        </div>

        <form onSubmit={handleFinish} className="bg-white p-8 rounded-[40px] shadow-2xl border border-slate-50 space-y-6">
          
          <div className="flex justify-center">
            <div className="relative group">
              <div className="h-24 w-24 bg-slate-50 rounded-full border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400 overflow-hidden">
                {imagePreview ? (
                  <img src={imagePreview} className="h-full w-full object-cover" alt="Profile" />
                ) : <Camera size={24} />}
              </div>
              <label className="absolute bottom-0 right-0 h-8 w-8 bg-blue-600 rounded-full border-4 border-white flex items-center justify-center text-white cursor-pointer hover:scale-110 transition-transform">
                <Plus size={14} />
                <input type="file" className="hidden" accept="image/*" onChange={handleImageChange} />
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <input 
              type="text" placeholder="Full Name" required value={formData.fullName}
              className="w-full bg-slate-50 rounded-2xl py-4 px-6 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              onChange={(e) => setFormData({...formData, fullName: e.target.value})}
            />
            <input 
              type="tel" placeholder="Phone Number" required value={formData.phone}
              className="w-full bg-slate-50 rounded-2xl py-4 px-6 font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
            />
          </div>

          {/* REAL-TIME LOCATION BUTTON */}
          <button 
            type="button" 
            onClick={requestLocation}
            className={`w-full py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all border-2 ${locationData ? 'border-emerald-500 bg-emerald-50 text-emerald-600' : 'border-blue-100 bg-blue-50 text-blue-600'}`}
          >
            {locationData ? <CheckCircle size={18} /> : <MapPin size={18} />}
            {locationData ? "Area Synced" : "Detect My Current Area"}
          </button>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black flex items-center justify-center gap-2 hover:bg-black transition-all shadow-xl active:scale-95 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Complete Setup"} 
            {!loading && <ChevronRight size={20} />}
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default CreateProfile;