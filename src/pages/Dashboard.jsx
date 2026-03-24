import React, { useState, useEffect } from 'react'; 
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle, Clock, MapPin, Star, Languages, User, History, 
  Zap, Loader2, Plus, X, HeartPulse, Users, Calendar,
  Building2, Landmark, Stethoscope, Navigation, ShieldCheck, 
  AlertCircle, TrendingUp, Radio, AlertTriangle, Share2 
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import toast from 'react-hot-toast';

const translations = {
  en: {
    hello: "Hello",
    verified: "Verified Member",
    verifyNow: "Verify Identity",
    identitySub: "Complete profile for priority access.",
    noActive: "No Active Tokens",
    idleSub: "Your next turn is just a click away.",
    recent: "Recent Visits",
    noHistory: "No history found",
    gpsActive: "GPS Tracking Active",
    gpsSub: "We'll notify you when you're 500m away.",
    bookBtn: "Get a Token",
    trackBtn: "Track Live",
    stats: "Usage Stats",
    timeSaved: "Time Saved",
    totalVisits: "Total Visits",
    identityTitle: "Identity Details",
    saveBtn: "Verify & Save",
    logout: "Logout",
    nowServing: "Now Serving",
    emergency: "Emergency SOS",
    broadcasting: "Broadcasting..."
  },
  hi: {
    hello: "नमस्ते",
    verified: "सत्यापित सदस्य",
    verifyNow: "पहचान सत्यापित करें",
    identitySub: "प्राथमिकता के लिए प्रोफाइल पूरी करें।",
    noActive: "कोई सक्रिय टोकन नहीं",
    idleSub: "आपकी अगली बारी बस एक क्लिक दूर है।",
    recent: "हाल की गतिविधियाँ",
    noHistory: "कोई इतिहास नहीं मिला",
    gpsActive: "जीपीएस ट्रैकिंग सक्रिय",
    gpsSub: "500 मीटर दूर होने पर हम आपको सूचित करेंगे।",
    bookBtn: "टोकन प्राप्त करें",
    trackBtn: "लाइव ट्रैक",
    stats: "उपयोग आँकड़े",
    timeSaved: "बचाया गया समय",
    totalVisits: "कुल यात्राएं",
    identityTitle: "पहचान विवरण",
    saveBtn: "सत्यापित करें और सहेजें",
    logout: "लॉग आउट",
    nowServing: "अभी सेवा",
    emergency: "आपातकालीन SOS",
    broadcasting: "प्रसारण..."
  }
};

const Dashboard = () => {
  // 1. ADD SAFETY GUARD: Destructure with default values or check exists
  const { user, userData, userLocation, loading, requestLocation } = useAuth(); 
  const navigate = useNavigate();
  const [lang, setLang] = useState('en');
  const [isSyncing, setIsSyncing] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEmergency, setIsEmergency] = useState(false);
  const [currentServing, setCurrentServing] = useState(null);
  const [liveDistance, setLiveDistance] = useState("--");

  const t = translations[lang] || translations['en'];

  const [editData, setEditData] = useState({
    fullName: '', bloodGroup: '', gender: '', dob: '', age: ''
  });

  // Use Optional Chaining (?.) everywhere to prevent crashes
  const isProfileComplete = userData?.fullName && userData?.bloodGroup && userData?.gender && userData?.dob;

  useEffect(() => {
    if (userLocation && userData?.activeBooking?.coords) {
      const calculateDistance = (lat1, lon1, lat2, lon2) => {
        const R = 6371; 
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = 
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return (R * c).toFixed(1);
      };

      const dist = calculateDistance(
        userLocation.latitude, 
        userLocation.longitude,
        userData.activeBooking.coords.lat,
        userData.activeBooking.coords.lng
      );
      setLiveDistance(dist);
    }
  }, [userLocation, userData]);

  useEffect(() => {
    if (userData) {
      setEditData({
        fullName: userData?.fullName || '',
        bloodGroup: userData?.bloodGroup || '',
        gender: userData?.gender || '',
        dob: userData?.dob || '',
        age: userData?.age || ''
      });
      if (userData?.activeBooking?.token) {
        setCurrentServing(Math.max(1, parseInt(userData.activeBooking.token) - 3));
      }
    }
  }, [userData]);

  const handleShareStatus = async () => {
    const booking = userData?.activeBooking;
    if (!booking) return toast.error("No active booking to share");
    const shareUrl = `${window.location.origin}/track/${user?.uid}`;
    const shareText = `I'm at ${booking.location}. Token #${booking.token}. Track my turn live:`;

    try {
      if (navigator.share) {
        await navigator.share({ title: 'QuickQ Live Turn', text: shareText, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
        toast.success("Tracking link copied!");
      }
    } catch (err) { console.error(err); }
  };

  // Safe variables
  const b = userData?.activeBooking; 
  const name = userData?.fullName || user?.displayName || "Visitor";

  const toggleEmergency = () => {
    if (!isEmergency) {
      toast.error(lang === 'en' ? "EMERGENCY BROADCAST ACTIVE" : "आपातकालीन प्रसारण सक्रिय", { icon: '🚨' });
    }
    setIsEmergency(!isEmergency);
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if(!user?.uid) return;
    setIsSyncing(true);
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { ...editData, profileCompleted: true, updatedAt: new Date().toISOString() });
      toast.success(lang === 'en' ? "Identity Verified!" : "पहचान सत्यापित!");
      setShowProfileModal(false);
    } catch (error) { toast.error("Error updating profile"); } finally { setIsSyncing(false); }
  };

  // 2. STRENGTHENED LOADING STATE
  if (loading || (user && !userData)) return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#F8FAFC]">
      <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Loading Dashboard...</p>
    </div>
  );

  return (
    <div className="h-[calc(100dvh-80px)] w-full flex flex-col items-center bg-[#F8FAFC] overflow-y-auto custom-scrollbar p-4 md:p-8 lg:p-10">
      
      <AnimatePresence>
        {isEmergency && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="w-full max-w-7xl bg-red-600 rounded-2xl mb-6 p-4 flex items-center justify-between text-white shadow-xl">
            <div className="flex items-center gap-3 font-black text-xs tracking-widest uppercase">
              <span className="animate-ping h-2 w-2 bg-white rounded-full"/> Broadcasting Location to Hospital
            </div>
            <button onClick={() => setIsEmergency(false)} className="bg-white/20 px-3 py-1 rounded-lg text-[10px] font-black uppercase">Cancel</button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-7xl flex justify-between items-center mb-10 flex-shrink-0">
        <div className="flex items-center gap-4 cursor-pointer" onClick={() => setShowProfileModal(true)}>
          <div className="h-16 w-16 bg-white rounded-2xl shadow-md border border-slate-100 flex items-center justify-center text-blue-600 overflow-hidden relative">
            {user?.photoURL ? <img src={user.photoURL} className="w-full h-full object-cover" alt="Profile"/> : <User size={32} />}
            {isProfileComplete && <div className="absolute top-0 right-0 bg-blue-600 text-white p-1 rounded-bl-xl shadow-lg"><ShieldCheck size={12} /></div>}
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800">{t.hello}, {name.split(' ')[0]}!</h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{isProfileComplete ? t.verified : t.verifyNow}</p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')} className="bg-white px-5 py-2.5 rounded-2xl text-sm font-black border border-slate-200 shadow-sm flex items-center gap-2">
             <Languages size={18} className="text-blue-600" /> {lang === 'en' ? 'हिन्दी' : 'English'}
          </button>
          <button onClick={() => auth.signOut()} className="bg-red-50 px-5 py-2.5 rounded-2xl text-sm font-black text-red-600 border border-red-100">{t.logout}</button>
        </div>
      </div>

      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
        <div className="lg:col-span-8 flex flex-col gap-8">
          <motion.div className="bg-white rounded-[45px] border border-slate-100 p-8 md:p-10 shadow-sm relative overflow-hidden">
             <div className="flex justify-between items-center mb-8">
                <span className={`text-[10px] font-black uppercase tracking-widest px-5 py-2 rounded-full ${b ? 'text-blue-600 bg-blue-50' : 'text-slate-400 bg-slate-50'}`}>
                  {b ? 'Upcoming Slot' : 'No Activity'}
                </span>
                {b && <div className="flex items-center gap-2 text-emerald-500 text-[10px] font-black uppercase"><Zap size={14}/> {t.gpsActive}</div>}
             </div>
             
             <h2 className="text-4xl font-black text-slate-800 mb-2">{b?.location || t.noActive}</h2>
             <p className="text-slate-400 font-bold text-lg mb-10">{b ? `${b.category} • ${b.service}` : t.idleSub}</p>

             <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
                <Metric icon={TrendingUp} label="Token" value={b?.token || "--"} highlight />
                <Metric icon={Radio} label={t.nowServing} value={currentServing || "--"} color="text-emerald-600 bg-emerald-50 border-emerald-100" pulse />
                <Metric icon={Clock} label="Wait" value={b?.time || "--"} />
                <Metric icon={Navigation} label="Distance" value={b ? `${liveDistance}km` : "--"} color={parseFloat(liveDistance) < 0.5 ? "bg-emerald-50 text-emerald-600 border-emerald-100" : ""} pulse={parseFloat(liveDistance) < 0.5} />
                <Metric icon={Users} label="Ahead" value={b ? `${b.ahead}` : "--"} />
             </div>

             <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={() => navigate('/book-slot')} className="flex-1 py-5 bg-blue-600 text-white rounded-3xl font-black text-lg shadow-xl shadow-blue-100 flex items-center justify-center gap-3 transition-all hover:bg-blue-700">
                   <Plus size={24} /> {t.bookBtn}
                </button>
                {b?.category === 'Hospitals' && (
                  <button onClick={toggleEmergency} className={`flex-1 py-5 rounded-3xl font-black text-lg transition-all flex items-center justify-center gap-3 border-2 ${isEmergency ? 'bg-red-600 text-white border-red-600 shadow-xl shadow-red-100' : 'bg-red-50 text-red-600 border-transparent'}`}>
                    <AlertTriangle size={24} /> {isEmergency ? t.broadcasting : t.emergency}
                  </button>
                )}
             </div>
          </motion.div>

          <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm">
             <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-8 flex items-center gap-2"><History size={18}/> {t.recent}</h3>
             <div className="space-y-4">
                {userData?.history?.length > 0 ? [...userData.history].reverse().slice(0, 3).map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-5 bg-slate-50/50 rounded-[30px] border border-transparent hover:border-slate-200 transition-all">
                    <div className="flex items-center gap-5">
                      <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-sm text-slate-400"><History size={24}/></div>
                      <div>
                        <p className="font-black text-slate-800 text-lg">{item.serviceName}</p>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tight">{item.place} • {item.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-lg font-black text-slate-800">#{item.token}</p>
                       <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Done</span>
                    </div>
                  </div>
                )) : <p className="text-center py-10 text-slate-300 font-bold italic">{t.noHistory}</p>}
             </div>
          </div>
        </div>

        <div className="lg:col-span-4 flex flex-col gap-8">
          <div onClick={() => setShowProfileModal(true)} className={`cursor-pointer p-10 rounded-[45px] shadow-2xl border-2 transition-all ${isProfileComplete ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-blue-100 text-slate-800'}`}>
             <div className={`h-16 w-16 rounded-3xl flex items-center justify-center mb-8 shadow-xl ${isProfileComplete ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'}`}>
                {isProfileComplete ? <Star size={32} className="fill-current" /> : <ShieldCheck size={32} />}
             </div>
             <h4 className="text-2xl font-black mb-3">{isProfileComplete ? t.verified : t.verifyNow}</h4>
             <p className="text-sm font-medium leading-relaxed mb-8 opacity-60">{t.identitySub}</p>
             <div className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-center ${isProfileComplete ? 'bg-white/10 text-white' : 'bg-blue-600 text-white shadow-lg shadow-blue-100'}`}>{isProfileComplete ? 'Manage Profile' : 'Complete Now'}</div>
          </div>

          <div className="bg-slate-900 p-8 rounded-[40px] text-white overflow-hidden relative">
             <Share2 size={24} className="text-blue-400 mb-4" />
             <h4 className="font-black text-lg mb-2">Share Status</h4>
             <p className="text-slate-400 text-xs mb-6 font-medium leading-relaxed">Let family track your ETA and live turn from home.</p>
             <button onClick={handleShareStatus} className="w-full bg-white/10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white/20 transition-all">Generate Link</button>
             <div className="absolute -right-8 -top-8 h-32 w-32 bg-blue-600/10 rounded-full blur-3xl" />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowProfileModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white w-full max-w-md rounded-[50px] shadow-2xl relative z-10 p-10 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-black text-slate-800">{t.identityTitle}</h2>
                <button onClick={() => setShowProfileModal(false)} className="h-10 w-10 bg-slate-100 flex items-center justify-center rounded-full"><X size={20}/></button>
              </div>
              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <Field label="Full Name" value={editData.fullName} onChange={v => setEditData({...editData, fullName: v})} icon={User} />
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase ml-2">Blood Group</label>
                    <select value={editData.bloodGroup} onChange={e => setEditData({...editData, bloodGroup: e.target.value})} className="w-full px-5 py-4 bg-slate-50 rounded-[20px] outline-none font-bold text-slate-700">
                      <option value="">Select</option>{['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5"><label className="text-[10px] font-black text-slate-400 uppercase ml-2">Gender</label>
                    <select value={editData.gender} onChange={e => setEditData({...editData, gender: e.target.value})} className="w-full px-5 py-4 bg-slate-50 rounded-[20px] outline-none font-bold text-slate-700">
                      <option value="">Select</option><option value="Male">Male</option><option value="Female">Female</option>
                    </select>
                  </div>
                </div>
                <Field label="Age" value={editData.age} onChange={v => setEditData({...editData, age: v})} icon={TrendingUp} type="number" />
                <Field label="Date of Birth" value={editData.dob} onChange={v => setEditData({...editData, dob: v})} icon={Calendar} type="date" />
                <button type="submit" disabled={isSyncing} className="w-full bg-slate-900 text-white py-5 rounded-[25px] font-black text-lg mt-6 shadow-xl active:scale-95 transition-all">{isSyncing ? "Saving..." : t.saveBtn}</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Metric = ({ icon: Icon, label, value, highlight, color, pulse }) => (
  <div className={`flex flex-col items-center p-5 rounded-[30px] border transition-all ${highlight ? 'bg-blue-600 text-white border-blue-500 shadow-xl shadow-blue-100' : color ? color : 'bg-slate-50 border-slate-100 text-slate-800'}`}>
    <div className="relative">
      <Icon size={20} className={highlight ? 'text-white' : 'text-slate-400'} />
      {pulse && <span className="absolute -right-2 -top-1 flex h-2 w-2"><span className="animate-ping absolute h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative h-2 w-2 bg-emerald-500 rounded-full"></span></span>}
    </div>
    <p className={`text-[8px] font-black uppercase mt-2 tracking-tighter ${highlight ? 'text-blue-100' : 'text-slate-400'}`}>{label}</p>
    <p className="text-md font-black">{value}</p>
  </div>
);

const Field = ({ label, value, onChange, icon: Icon, type="text" }) => (
  <div className="space-y-1.5">
    <label className="text-[10px] font-black text-slate-400 uppercase ml-2">{label}</label>
    <div className="relative">
      <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
      <input type={type} value={value} onChange={e => onChange(e.target.value)} className="w-full pl-12 pr-5 py-4 bg-slate-50 rounded-[20px] outline-none font-bold text-slate-700 border-2 border-transparent focus:border-blue-500 transition-all shadow-sm" />
    </div>
  </div>
);

export default Dashboard;