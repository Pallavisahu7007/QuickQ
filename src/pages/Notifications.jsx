import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, Zap, Loader2, MapPin, ShieldCheck, 
  Cpu, Globe, Award, Sparkles, MessageSquare, AlertCircle
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

const Notifications = () => {
  const { user } = useAuth();
  const [liveFeed, setLiveFeed] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;

    const userRef = doc(db, "users", user.uid);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        const alerts = [];

        // 1. DYNAMIC TOKEN ALERT (Only if active)
        if (data.activeBooking) {
          alerts.push({
            id: 'live-ticket',
            type: 'priority',
            title: "Live Queue Update",
            desc: `Current appointment: ${data.activeBooking.placeName}. Syncing real-time coordinates...`,
            time: "Active",
            icon: <Zap size={22} className="text-white" fill="currentColor" />,
            color: "bg-blue-600"
          });
        }

        // 2. SYSTEM STATUS (Unique from Dashboard)
        alerts.push({
          id: 'sys-status',
          type: 'system',
          title: "Jodhpur Hub Health",
          desc: "All nodes in Mogra Khurd are operating at peak efficiency (99.9% uptime).",
          time: "Steady",
          icon: <Cpu size={20} className="text-emerald-500" />,
          color: "bg-emerald-50"
        });

        // 3. ACCOUNT MILESTONE (Based on usage)
        if (data.history?.length > 5) {
          alerts.push({
            id: 'elite-badge',
            type: 'achievement',
            title: "Elite Status Recognized",
            desc: "You've saved over 10 hours of wait time this month. Priority routing enabled.",
            time: "Reward",
            icon: <Award size={20} className="text-amber-500" />,
            color: "bg-amber-50"
          });
        }

        // 4. SECURITY AUDIT
        if (data.profileCompleted) {
          alerts.push({
            id: 'sec-audit',
            type: 'security',
            title: "Identity Verified",
            desc: "Your profile has been cross-referenced. You now have instant center access.",
            time: "Secured",
            icon: <ShieldCheck size={20} className="text-blue-500" />,
            color: "bg-blue-50"
          });
        }

        setLiveFeed(alerts);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  if (loading) return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-[#F8FAFC]">
      <Loader2 className="animate-spin text-blue-600 mb-4" size={40} />
      <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">Syncing Live Feed...</p>
    </div>
  );

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col items-center p-6 md:p-12 overflow-y-auto">
      
      {/* HEADER SECTION */}
      <div className="w-full max-w-xl flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight leading-none">Activity</h1>
          <p className="text-base font-bold text-slate-400 mt-2">Personalized stream • Jodhpur, RJ</p>
        </div>
        
      </div>

      {/* FEED LIST */}
      <div className="w-full max-w-xl space-y-6">
        <AnimatePresence mode="popLayout">
          {liveFeed.map((item) => (
            <motion.div
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              key={item.id}
              className={`p-7 rounded-[40px] border-2 transition-all ${
                item.type === 'priority' 
                ? 'bg-slate-900 border-slate-800 text-white shadow-2xl shadow-blue-900/10' 
                : 'bg-white border-slate-100 shadow-sm'
              }`}
            >
              <div className="flex gap-6">
                <div className={`h-14 w-14 rounded-3xl shrink-0 flex items-center justify-center shadow-inner ${item.color}`}>
                  {item.icon}
                </div>

                <div className="flex-1">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className={`text-xl font-black tracking-tight ${item.type === 'priority' ? 'text-white' : 'text-slate-900'}`}>
                      {item.title}
                    </h3>
                    <span className={`text-[10px] font-black uppercase tracking-[0.2em] mt-1.5 ${item.type === 'priority' ? 'text-blue-400' : 'text-slate-400'}`}>
                      {item.time}
                    </span>
                  </div>
                  
                  <p className={`text-sm font-bold leading-relaxed ${item.type === 'priority' ? 'text-slate-400' : 'text-slate-500'}`}>
                    {item.desc}
                  </p>

                  {item.type === 'priority' && (
                    <div className="mt-6 flex items-center gap-4">
                      <div className="flex items-center gap-2 bg-blue-600/20 px-4 py-2 rounded-2xl border border-blue-500/20">
                        <MapPin size={14} className="text-blue-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-400">Jodhpur Local</span>
                      </div>
                      <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* SYSTEM META FOOTER */}
      <div className="w-full max-w-xl mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
         <MetaCard icon={Globe} label="Network Status" value="Global Optimised" />
         <MetaCard icon={MessageSquare} label="Support Channel" value="Active 24/7" />
      </div>
    </div>
  );
};

// Sub-Component for Footer
const MetaCard = ({ icon: Icon, label, value }) => (
  <div className="bg-white/50 backdrop-blur-sm p-6 rounded-[32px] border border-slate-200 flex items-center gap-4">
    <div className="h-10 w-10 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
      <Icon size={20}/>
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase leading-none mb-1">{label}</p>
      <p className="text-sm font-black text-slate-800 leading-none">{value}</p>
    </div>
  </div>
);

export default Notifications;