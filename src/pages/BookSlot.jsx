import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Stethoscope, Building2, Landmark, MapPin, 
  ChevronRight, Clock, ShieldCheck, Search, ArrowLeft, Loader2, ShoppingBag 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import { mockData } from '../data/mockData';
import toast from 'react-hot-toast';

// Helper: Calculate distance between two coordinates in KM
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const BookSlot = () => {
  const { user } = useAuth(); 
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
  // LOCKED: Jodhpur Mogra Khurd coordinates to prevent Jhansi detection
  const MOGRA_LAT = 26.1558;
  const MOGRA_LNG = 73.0554;

  const [booking, setBooking] = useState({
    category: '',
    placeName: '',
    service: 'General Consultation',
    time: '',
    distance: ''
  });

  const categories = [
    { name: 'Hospitals', icon: Stethoscope, color: 'bg-red-500', desc: 'Clinics & Emergency' },
    { name: 'Govt. Offices', icon: Building2, color: 'bg-blue-500', desc: 'Registry & Aadhaar' },
    { name: 'Banks', icon: Landmark, color: 'bg-emerald-500', desc: 'Finance & Accounts' },
    { name: 'Markets', icon: ShoppingBag, color: 'bg-purple-500', desc: 'Retail & Grocery' }
  ];

  const filteredPlaces = mockData.services
    .filter(p => 
      p.category === booking.category && 
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .map(p => {
      // Calculate from Jodhpur center point
      const d = calculateDistance(MOGRA_LAT, MOGRA_LNG, p.location?.lat, p.location?.lng);
      
      return {
        ...p,
        distNum: d || 999,
        distDisplay: d === null ? "---" : d < 1 ? `${(d * 1000).toFixed(0)}m` : `${d.toFixed(1)}km`
      };
    })
    .sort((a, b) => a.distNum - b.distNum);

  const slots = ["09:00 AM", "10:30 AM", "11:00 AM", "01:30 PM", "02:00 PM", "04:30 PM"];

  const handleFinalConfirm = async () => {
    setLoading(true);
    try {
      const tokenID = `Q-${Math.floor(100 + Math.random() * 900)}`;
      const appointmentDate = new Date().toLocaleDateString('en-IN');
      const selectedPlace = mockData.services.find(p => p.name === booking.placeName);

      const newBooking = { 
        ...booking, 
        token: tokenID, 
        date: appointmentDate, 
        status: "Upcoming",
        locationCoords: selectedPlace ? selectedPlace.location : null 
      };

      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        activeBooking: newBooking,
        history: arrayUnion({ 
          serviceName: `${booking.category}: ${booking.service}`, 
          date: appointmentDate, 
          token: tokenID, 
          place: booking.placeName 
        })
      });

      toast.success("Token Generated Successfully!");
      navigate('/dashboard');
    } catch (error) {
      toast.error("Booking failed");
    } finally {
      setLoading(false);
      setShowConfirmModal(false);
    }
  };

  return (
    <div className="min-h-[calc(100dvh-80px)] w-full bg-[#F8FAFC] p-6 flex flex-col items-center overflow-y-auto custom-scrollbar">
      <div className="w-full max-w-md">
        
        {/* Navigation Header */}
        <div className="flex items-center justify-between mb-8">
          {step > 1 ? (
            <button onClick={() => setStep(step - 1)} className="p-3 bg-white rounded-2xl shadow-sm text-slate-400">
              <ArrowLeft size={20}/>
            </button>
          ) : <div className="w-10"/>}
          
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-50">
             <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_5px_rgba(59,130,246,0.5)]" />
             <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
               Mogra Khurd Live
             </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <h2 className="text-3xl font-black text-slate-800 mb-2">What do you <br/><span className="text-blue-600">need today?</span></h2>
              {categories.map((cat) => (
                <button key={cat.name} onClick={() => { setBooking({...booking, category: cat.name}); setStep(2); }} 
                  className="w-full bg-white p-6 rounded-[32px] border border-slate-100 flex items-center gap-5 hover:border-blue-200 transition-all text-left shadow-sm group">
                  <div className={`${cat.color} p-4 rounded-2xl text-white shadow-lg`}><cat.icon size={28}/></div>
                  <div>
                    <p className="font-black text-slate-800 text-lg">{cat.name}</p>
                    <p className="text-xs font-bold text-slate-400">{cat.desc}</p>
                  </div>
                  <ChevronRight className="ml-auto text-slate-200 group-hover:text-blue-500" />
                </button>
              ))}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <h2 className="text-3xl font-black text-slate-800 mb-6">Nearest <span className="text-blue-600">Centers</span></h2>
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20}/>
                <input type="text" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} placeholder="Search in Jodhpur..." 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border-none shadow-sm font-bold bg-white outline-none ring-2 ring-transparent focus:ring-blue-500 transition-all" />
              </div>
              <div className="space-y-3 pb-10">
                {filteredPlaces.map((p) => (
                  <button key={p.id} onClick={() => { setBooking({...booking, placeName: p.name, distance: p.distDisplay}); setStep(3); }} 
                    className="w-full bg-white p-5 rounded-[32px] border border-slate-100 flex flex-col items-start gap-1 shadow-sm hover:border-blue-200 transition-all">
                    <div className="flex justify-between w-full">
                      <span className="font-black text-slate-800">{p.name}</span>
                      <span className="text-blue-600 font-black text-[10px] bg-blue-50 px-2 py-1 rounded-lg">{p.distDisplay}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-400"><MapPin size={12} className="inline mr-1"/>{p.address}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
              <div className="bg-white p-8 rounded-[40px] shadow-2xl border border-slate-50 text-center">
                <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4"><ShieldCheck size={32} /></div>
                <h3 className="text-2xl font-black text-slate-800">{booking.placeName}</h3>
                <p className="text-blue-600 font-black text-[10px] uppercase mt-2">{booking.distance} from Mogra Khurd</p>
                <div className="grid grid-cols-2 gap-3 my-8">
                  {slots.map((slot) => (
                    <button key={slot} onClick={() => setBooking({...booking, time: slot})}
                      className={`py-4 rounded-2xl text-xs font-black border-2 transition-all ${booking.time === slot ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-50 text-slate-400'}`}>{slot}</button>
                  ))}
                </div>
                <button onClick={() => setShowConfirmModal(true)} disabled={!booking.time} className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black text-lg shadow-xl active:scale-95 transition-transform">Next Step</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowConfirmModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-white w-full max-w-sm rounded-[50px] shadow-2xl relative z-10 p-10 overflow-hidden text-center">
              <div className="h-14 w-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4"><ShieldCheck size={28}/></div>
              <h3 className="text-2xl font-black text-slate-800 mb-6">Review Booking</h3>
              <div className="space-y-4 bg-slate-50 p-6 rounded-[32px] mb-8 border border-slate-100 text-left">
                <SummaryItem label="Center" value={booking.placeName} />
                <SummaryItem label="Time Slot" value={booking.time} />
                <SummaryItem label="Service" value={booking.service} />
              </div>
              <div className="flex flex-col gap-3">
                <button onClick={handleFinalConfirm} disabled={loading} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-sm flex items-center justify-center gap-2 shadow-xl active:scale-95 transition-all">
                  {loading ? <Loader2 className="animate-spin" /> : "Confirm & Generate Token"}
                </button>
                <button onClick={() => setShowConfirmModal(false)} className="text-[10px] font-black text-slate-400 uppercase tracking-widest py-2">Go Back</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const SummaryItem = ({ label, value }) => (
  <div className="flex justify-between items-start gap-4">
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{label}</span>
    <span className="text-[11px] font-black text-slate-800 text-right">{value}</span>
  </div>
);

export default BookSlot;