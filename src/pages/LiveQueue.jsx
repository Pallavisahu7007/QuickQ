import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  User, Users, Hourglass, ShieldCheck, MapPin, Navigation, 
  QrCode, X, Trash2, Map as MapIcon, ChevronRight, Info
} from 'lucide-react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import toast from 'react-hot-toast';

const LiveQueue = () => {
  const { user, userData } = useAuth();
  const navigate = useNavigate();
  const [showQR, setShowQR] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  // 1. Data Parsing
  const b = userData?.activeBooking;
  const myTokenData = b?.token || "A-00";
  const myTokenNumber = parseInt(myTokenData.split('-')[1]) || 0;
  
  // Logic: Current serving starts 3 behind, increments every 15s for demo
  const [currentServing, setCurrentServing] = useState(Math.max(1, myTokenNumber - 3));

  const distance = parseFloat(b?.distance) || 0;
  const travelTime = Math.ceil(distance * 5); // 5 mins per km
  const remainingPeople = Math.max(0, myTokenNumber - currentServing);
  const estWaitTime = remainingPeople * 4; // 4 mins per person
  const shouldLeaveNow = travelTime >= estWaitTime && remainingPeople > 0;

  useEffect(() => {
    if (remainingPeople > 0) {
      const interval = setInterval(() => {
        setCurrentServing(prev => prev + 1);
      }, 15000); 
      return () => clearInterval(interval);
    }
  }, [remainingPeople]);

  const handleCancel = async () => {
    try {
      await updateDoc(doc(db, "users", user.uid), { activeBooking: null });
      toast.success("Token Cancelled");
      navigate('/dashboard');
    } catch (e) { toast.error("Error cancelling"); }
  };

  if (!b) return (
    <div className="h-screen flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-slate-100 p-6 rounded-full mb-4"><Info size={40} className="text-slate-400"/></div>
      <h2 className="text-xl font-black text-slate-800">No Active Token found</h2>
      <button onClick={() => navigate('/book-slot')} className="mt-4 bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold">Book Now</button>
    </div>
  );

  return (
    <div className="min-h-[calc(100dvh-80px)] w-full bg-[#F8FAFC] flex flex-col items-center p-6 md:p-12 overflow-y-auto custom-scrollbar">
      
      {/* 📍 LEAVE NOW ALERT */}
      <AnimatePresence>
        {shouldLeaveNow && (
          <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full max-w-xl bg-orange-500 text-white p-5 rounded-[2rem] mb-6 flex items-center justify-between shadow-xl shadow-orange-100">
            <div className="flex items-center gap-4">
              <div className="bg-white/20 p-2 rounded-xl animate-bounce"><Navigation size={20} /></div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Traffic Alert</p>
                <p className="text-sm font-bold">Leave now to reach on time!</p>
              </div>
            </div>
            <button onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.location)}`)} className="bg-white text-orange-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase">Open Maps</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* THE DIGITAL TICKET PASS */}
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-xl bg-white rounded-[40px] shadow-2xl overflow-hidden border border-slate-100">
        
        {/* Pass Top */}
        <div className="bg-slate-900 p-8 text-white relative">
          <div className="flex justify-between items-start mb-6">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-400 mb-1">Live Priority Pass</p>
              <h2 className="text-3xl font-black tracking-tight">{b.location}</h2>
            </div>
            <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md border border-white/10">
               <ShieldCheck size={24} className="text-blue-400" />
            </div>
          </div>
          <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black tracking-widest uppercase">
            <MapPin size={12} /> {distance} KM Away from you
          </div>
          {/* Decorative Circle Cutouts */}
          <div className="absolute -bottom-4 -left-4 w-8 h-8 bg-[#F8FAFC] rounded-full" />
          <div className="absolute -bottom-4 -right-4 w-8 h-8 bg-[#F8FAFC] rounded-full" />
        </div>

        {/* Pass Middle: Tokens */}
        <div className="p-8 border-b border-dashed border-slate-100 grid grid-cols-2 gap-4">
          <div className="bg-slate-50 p-6 rounded-3xl text-center">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Now Serving</p>
            <p className="text-4xl font-black text-slate-800 tracking-tighter">#{currentServing}</p>
          </div>
          <div className="bg-blue-50 p-6 rounded-3xl text-center border border-blue-100">
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Your Token</p>
            <p className="text-4xl font-black text-blue-600 tracking-tighter">#{myTokenNumber}</p>
          </div>
        </div>

        {/* Pass Bottom: Stats */}
        <div className="p-8 grid grid-cols-3 gap-4">
          <StatMini icon={Users} label="Ahead" value={remainingPeople} />
          <StatMini icon={Hourglass} label="Wait" value={`${estWaitTime}m`} />
          <StatMini icon={Navigation} label="Travel" value={`${travelTime}m`} />
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 p-6 flex gap-3">
          <button onClick={() => setShowQR(true)} className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 shadow-lg shadow-blue-100">
            <QrCode size={18} /> Show Check-In QR
          </button>
          <button onClick={() => setShowCancelConfirm(true)} className="p-4 bg-red-50 text-red-500 rounded-2xl hover:bg-red-100 transition-all">
            <Trash2 size={20} />
          </button>
        </div>
      </motion.div>

      {/* QR MODAL */}
      <AnimatePresence>
        {showQR && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowQR(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="bg-white p-10 rounded-[50px] relative z-10 flex flex-col items-center text-center shadow-2xl max-w-sm w-full">
              <div className="bg-slate-900 p-6 rounded-[3rem] mb-6 shadow-xl">
                <QrCode size={160} className="text-white" />
              </div>
              <h3 className="text-2xl font-black text-slate-800 leading-none">Ready to Check-In</h3>
              <p className="text-slate-400 font-bold text-[10px] mt-4 uppercase tracking-[0.2em]">Scan at {b.location}</p>
              <button onClick={() => setShowQR(false)} className="mt-8 w-full bg-slate-100 text-slate-600 py-4 rounded-2xl font-black">Close</button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CANCEL CONFIRMATION MODAL (Double Confirmation) */}
      <AnimatePresence>
        {showCancelConfirm && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCancelConfirm(false)} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />
            <motion.div initial={{ y: 50 }} animate={{ y: 0 }} exit={{ y: 50 }} className="bg-white p-8 rounded-[40px] relative z-10 w-full max-w-sm shadow-2xl">
              <div className="h-14 w-14 bg-red-50 text-red-500 rounded-2xl flex items-center justify-center mb-6"><Trash2 size={28}/></div>
              <h3 className="text-2xl font-black text-slate-800">Cancel Token?</h3>
              <p className="text-slate-400 font-medium text-sm mt-2">You will lose your position in the queue. This action cannot be undone.</p>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setShowCancelConfirm(false)} className="flex-1 py-4 bg-slate-100 rounded-2xl font-black text-slate-500 text-xs">KEEP IT</button>
                <button onClick={handleCancel} className="flex-1 py-4 bg-red-500 rounded-2xl font-black text-white text-xs shadow-lg shadow-red-100">CANCEL NOW</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const StatMini = ({ icon: Icon, label, value }) => (
  <div className="flex flex-col items-center text-center gap-1">
    <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 mb-1"><Icon size={18}/></div>
    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
    <p className="text-sm font-black text-slate-700">{value}</p>
  </div>
);

export default LiveQueue;