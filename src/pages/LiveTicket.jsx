import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, Bell, ArrowLeft, QrCode, Zap } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { db, auth } from '../firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../hooks/useAuth';

const LiveTicket = () => {
  const { businessId } = useParams(); // Get ID from URL
  const { userData } = useAuth();
  const navigate = useNavigate();
  const [businessData, setBusinessData] = useState(null);
  const [myPosition, setMyPosition] = useState(0);

  useEffect(() => {
    if (!businessId) return;

    // Listen to the Business for live updates
    const unsub = onSnapshot(doc(db, "businesses", businessId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setBusinessData(data);
        
        // Find my position in the queue
        const index = data.queue.findIndex(item => item.userId === auth.currentUser?.uid);
        setMyPosition(index + 1);
      }
    });

    return () => unsub();
  }, [businessId]);

  return (
    <div className="min-h-screen bg-slate-50 p-6 flex flex-col items-center">
      {/* HEADER */}
      <div className="w-full max-w-md flex justify-between items-center mb-8">
        <button onClick={() => navigate(-1)} className="p-3 bg-white rounded-2xl shadow-sm text-slate-400">
          <ArrowLeft size={20} />
        </button>
        <span className="font-black text-slate-800 uppercase text-[10px] tracking-widest">Live Token</span>
        <div className="h-10 w-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-100">
          <Zap size={20} fill="currentColor" />
        </div>
      </div>

      {/* THE TICKET CARD */}
      <motion.div 
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md bg-white rounded-[3.5rem] shadow-2xl shadow-blue-900/5 border border-white p-10 text-center relative overflow-hidden"
      >
        <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.3em] mb-4">
          {businessData?.businessName || "QuickQ Partner"}
        </p>
        
        <div className="relative inline-block mb-8">
          <motion.div 
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="absolute inset-0 bg-blue-100 rounded-full blur-2xl opacity-30"
          />
          <h1 className="text-8xl font-black text-slate-900 relative z-10 tracking-tighter">
            #{userData?.activeToken || "00"}
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-10">
          <div className="bg-slate-50 p-4 rounded-3xl">
            <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Position</p>
            <p className="text-xl font-black text-slate-800">{myPosition === 0 ? "Serving" : myPosition}</p>
          </div>
          <div className="bg-slate-50 p-4 rounded-3xl">
            <p className="text-[8px] font-black text-slate-400 uppercase mb-1">Wait Time</p>
            <p className="text-xl font-black text-slate-800">{myPosition * 10}m</p>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="space-y-2 mb-10 px-4">
          <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase">
            <span>Progress</span>
            <span>{myPosition === 0 ? "100%" : "75%"}</span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: myPosition === 0 ? '100%' : '75%' }}
              className="h-full bg-blue-600"
            />
          </div>
        </div>

        <button className="w-full bg-slate-900 text-white h-20 rounded-[2rem] font-black flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all">
          <QrCode size={24} /> SHOW QR CODE
        </button>

        {/* Decorative Ticket Cuts */}
        <div className="absolute top-1/2 -left-4 w-8 h-8 bg-slate-50 rounded-full" />
        <div className="absolute top-1/2 -right-4 w-8 h-8 bg-slate-50 rounded-full" />
      </motion.div>

      {/* BOTTOM INFO */}
      <div className="w-full max-w-md mt-8 space-y-4">
        <div className="flex items-center gap-4 bg-white/50 backdrop-blur-md p-6 rounded-3xl border border-white">
          <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center">
            <MapPin size={24} />
          </div>
          <div>
            <p className="text-xs font-black text-slate-800">{businessData?.address || "Jhansi, UP"}</p>
            <p className="text-[10px] font-bold text-slate-400 italic">2.4 km from your location</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTicket;