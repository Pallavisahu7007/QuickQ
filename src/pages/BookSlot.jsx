import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Stethoscope, Building2, Landmark, MapPin, 
  ChevronRight, Clock, ShieldCheck, Search, ArrowLeft, Loader2, CheckCircle2, AlertCircle 
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { doc, updateDoc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';
import toast from 'react-hot-toast';

// Helper: Calculate distance between two coordinates in KM
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return (R * c).toFixed(1);
};

const REAL_LOCATIONS = [
  { name: 'District Hospital Jhansi', lat: 25.4412, lng: 78.5601, category: 'Hospitals', address: 'Civil Lines' },
  { name: 'St. Jude Hospital', lat: 25.4621, lng: 78.5512, category: 'Hospitals', address: 'Sipri Bazar' },
  { name: 'SBI Main Branch Jhansi', lat: 25.4490, lng: 78.5710, category: 'Banks', address: 'Elite Crossing' },
  { name: 'HDFC Bank Kacheri', lat: 25.4380, lng: 78.5750, category: 'Banks', address: 'Kacheri Road' },
  { name: 'RTO Office Jhansi', lat: 25.4210, lng: 78.5810, category: 'Govt. Offices', address: 'Gwalior Road' },
  { name: 'Aadhaar Sewa Kendra', lat: 25.4510, lng: 78.5690, category: 'Govt. Offices', address: 'Sadkar Bazar' },
];

const BookSlot = () => {
  const { user, userLocation } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  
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
    { name: 'Banks', icon: Landmark, color: 'bg-emerald-500', desc: 'Finance & Accounts' }
  ];

  const filteredPlaces = REAL_LOCATIONS.filter(p => 
    p.category === booking.category && 
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  ).map(p => ({
    ...p,
    dist: userLocation ? calculateDistance(userLocation.lat, userLocation.lng, p.lat, p.lng) : '?'
  }));

  const slots = ["09:00 AM", "10:30 AM", "11:00 AM", "01:30 PM", "02:00 PM", "04:30 PM"];

  const handleFinalConfirm = async () => {
    setLoading(true);
    try {
      const tokenID = `Q-${Math.floor(100 + Math.random() * 900)}`;
      const appointmentDate = new Date().toLocaleDateString('en-IN');

      const newBooking = {
        location: booking.placeName,
        category: booking.category,
        service: booking.service,
        time: booking.time,
        distance: booking.distance,
        token: tokenID,
        date: appointmentDate,
        ahead: Math.floor(Math.random() * 8 + 2).toString(),
        checkedIn: false,
        status: "Upcoming"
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
        
        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8">
          {step > 1 && (
            <button onClick={() => setStep(step - 1)} className="p-3 bg-white rounded-2xl shadow-sm text-slate-400">
              <ArrowLeft size={20}/>
            </button>
          )}
          <div className="flex gap-2 mx-auto">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-1.5 w-8 rounded-full transition-all duration-500 ${step >= i ? 'bg-blue-600' : 'bg-slate-200'}`} />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <h2 className="text-3xl font-black text-slate-800 mb-2">What do you <br/><span className="text-blue-600">need today?</span></h2>
              {categories.map((cat) => (
                <button key={cat.name} onClick={() => { setBooking({...booking, category: cat.name}); setStep(2); }} 
                  className="w-full bg-white p-6 rounded-[32px] border border-slate-100 flex items-center gap-5 hover:border-blue-200 transition-all text-left shadow-sm">
                  <div className={`${cat.color} p-4 rounded-2xl text-white shadow-lg`}><cat.icon size={28}/></div>
                  <div>
                    <p className="font-black text-slate-800 text-lg">{cat.name}</p>
                    <p className="text-xs font-bold text-slate-400">{cat.desc}</p>
                  </div>
                  <ChevronRight className="ml-auto text-slate-200" />
                </button>
              ))}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <h2 className="text-3xl font-black text-slate-800 mb-6">Select <span className="text-blue-600">Location</span></h2>
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={20}/>
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Search ${booking.category}...`} 
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border-none shadow-sm font-bold bg-white outline-none ring-2 ring-transparent focus:ring-blue-500 transition-all" 
                />
              </div>
              
              <div className="space-y-3">
                {filteredPlaces.map((p) => (
                  <button key={p.name} onClick={() => { setBooking({...booking, placeName: p.name, distance: p.dist}); setStep(3); }} 
                    className="w-full bg-white p-5 rounded-[32px] border border-slate-100 flex flex-col items-start gap-1 hover:border-blue-200 transition-all shadow-sm">
                    <div className="flex justify-between w-full">
                      <span className="font-black text-slate-800">{p.name}</span>
                      <span className="text-emerald-500 font-black text-[10px] bg-emerald-50 px-2 py-1 rounded-lg uppercase tracking-widest">Live</span>
                    </div>
                    <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
                      <MapPin size={12}/> {p.dist} km away • {p.address}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="bg-white p-8 rounded-[40px] shadow-2xl border border-slate-50 text-center">
                <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <ShieldCheck size={32} />
                </div>
                <h3 className="text-2xl font-black text-slate-800 leading-tight">{booking.placeName}</h3>
                <p className="text-blue-600 font-black text-[10px] uppercase tracking-[0.2em] mt-2">{booking.distance} km from you</p>

                <div className="grid grid-cols-2 gap-3 my-8">
                  {slots.map((slot) => (
                    <button key={slot} onClick={() => setBooking({...booking, time: slot})}
                      className={`py-4 rounded-2xl text-xs font-black border-2 transition-all flex items-center justify-center gap-2 ${
                        booking.time === slot ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-slate-50 bg-slate-50 text-slate-400'
                      }`}>
                      <Clock size={14} /> {slot}
                    </button>
                  ))}
                </div>

                <button onClick={() => setShowConfirmModal(true)} disabled={!booking.time} 
                  className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black text-lg shadow-xl hover:bg-black active:scale-95 transition-all">
                  Next Step
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* DOUBLE CONFIRMATION MODAL */}
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              onClick={() => setShowConfirmModal(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
            
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} className="bg-white w-full max-w-sm rounded-[50px] shadow-2xl relative z-10 p-10 overflow-hidden">
              <div className="text-center mb-8">
                <div className="h-14 w-14 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4"><ShieldCheck size={28}/></div>
                <h3 className="text-2xl font-black text-slate-800">Review Booking</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">Almost there!</p>
              </div>

              <div className="space-y-4 bg-slate-50 p-6 rounded-[32px] mb-8 border border-slate-100">
                <SummaryItem label="Center" value={booking.placeName} />
                <SummaryItem label="Time Slot" value={booking.time} />
                <SummaryItem label="Service" value={booking.service} />
              </div>

              <div className="flex flex-col gap-3">
                <button onClick={handleFinalConfirm} disabled={loading}
                  className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-sm flex items-center justify-center gap-2 shadow-xl shadow-blue-100 hover:bg-blue-700">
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
    <span className="text-xs font-black text-slate-800 text-right">{value}</span>
  </div>
);

export default BookSlot;