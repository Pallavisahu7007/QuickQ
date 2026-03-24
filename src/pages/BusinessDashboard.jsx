import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Users, UserCheck, Clock, AlertCircle, 
  Play, Pause, BarChart3, Settings, 
  LogOut, User, ArrowRight, TrendingUp,
  Edit3, Save, MapPin, Loader2, Calendar, 
  Download, FileText, CheckCircle2, SkipForward,
  Building2, Briefcase
} from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, onSnapshot, updateDoc, increment } from 'firebase/firestore';
import toast from 'react-hot-toast';

// IMPORT: Ensure Analytics.jsx is in the same folder
import Analytics from './Analytics'; 

const BusinessDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('live'); 
  const [isDataLoaded, setIsDataLoaded] = useState(false); 
  
  const [activeQueue, setActiveQueue] = useState([]);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [stats, setStats] = useState({ totalServed: 0, avgWait: "14m", peakTime: "11:00 AM" });
  
  const [businessProfile, setBusinessProfile] = useState({
    businessName: '',
    category: '',
    address: '',
    slotsPerHour: '',
    offDays: [],
    operatingHours: { open: '09:00', close: '18:00' }
  });

  // 1. AUTH & DATA SYNC
  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        const unsubData = onSnapshot(doc(db, "businesses", user.uid), (doc) => {
          if (doc.exists()) {
            const data = doc.data();
            setActiveQueue(data.queue || []);
            setCurrentTicket(data.currentlyServing || null);
            setBusinessProfile(prev => ({ ...prev, ...data }));
            setStats(prev => ({ 
              ...prev, 
              totalServed: data.totalServed || 0,
              avgWait: data.avgWait || "14m"
            }));
            setIsDataLoaded(true); 
          }
        });
        return () => unsubData();
      }
    });
    return () => unsubAuth();
  }, []);

  // 2. QUEUE LOGIC
  const callNext = async () => {
    if (activeQueue.length === 0) return toast.error("Queue is empty!");
    const nextUser = activeQueue[0];
    const newQueue = activeQueue.slice(1);
    const businessId = auth.currentUser?.uid;

    try {
      await updateDoc(doc(db, "businesses", businessId), {
        currentlyServing: nextUser,
        queue: newQueue,
        totalServed: increment(1)
      });
      toast.success(`Now Calling: ${nextUser.token}`, { icon: '🔔' });
    } catch (err) {
      toast.error("Action failed");
    }
  };

  const handleGoToUpdate = (e) => {
    if(e) e.preventDefault();
    navigate('/business-setup');
  };

  // 3. LOADING GUARD
  if (!isDataLoaded) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-900">
        <Loader2 className="animate-spin text-emerald-500 mb-4" size={40} />
        <p className="text-emerald-500 font-black text-[10px] tracking-[0.3em] uppercase">Syncing Live Ecosystem</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row">
      
      {/* SIDEBAR */}
      <aside className="w-full lg:w-72 bg-slate-900 text-white p-8 flex flex-col shadow-2xl z-20">
        <div className="flex items-center gap-3 mb-12">
          <div className="h-10 w-10 bg-emerald-500 rounded-xl flex items-center justify-center text-slate-900 font-black italic">Q</div>
          <span className="text-xl font-black tracking-widest uppercase">QuickQ <span className="text-[8px] border border-emerald-500/50 px-2 py-0.5 rounded-full text-emerald-500 ml-2">Partner</span></span>
        </div>

        <nav className="space-y-2 flex-1">
          <SidebarLink icon={<Users size={20}/>} label="Live Queue" active={activeTab === 'live'} onClick={() => setActiveTab('live')} />
          <SidebarLink icon={<BarChart3 size={20}/>} label="Analytics" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
          <SidebarLink icon={<Settings size={20}/>} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </nav>

        <button onClick={() => auth.signOut()} className="mt-auto flex items-center gap-3 text-slate-400 hover:text-white transition-all font-bold text-sm bg-white/5 p-4 rounded-2xl">
          <LogOut size={18} /> Logout
        </button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: LIVE QUEUE */}
          {activeTab === 'live' && (
            <motion.div key="live" className="p-6 lg:p-12" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <header className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                <StatCard icon={<UserCheck className="text-emerald-500" />} label="Today's Flow" value={stats.totalServed} sub="Served" />
                <StatCard icon={<Clock className="text-blue-500" />} label="Avg. Wait" value={stats.avgWait} sub="Per User" />
                <StatCard icon={<AlertCircle className="text-orange-500" />} label="Queue Length" value={activeQueue.length} sub="Waiting" />
              </header>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-10">
                <div className="xl:col-span-8 space-y-8">
                  <section className="bg-white rounded-[3.5rem] p-10 shadow-xl border border-slate-50 text-center relative overflow-hidden">
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Now Serving</p>
                     <h2 className="text-9xl font-black text-slate-900 mb-6 tracking-tighter">
                       {currentTicket ? `#${currentTicket.token}` : "---"}
                     </h2>
                     <div className="flex items-center justify-center gap-3 text-slate-500 font-bold mb-10">
                        <User size={18} /> {currentTicket ? currentTicket.userName : "No Active Session"}
                     </div>
                     <div className="flex gap-4 max-w-md mx-auto relative z-10">
                        <button onClick={callNext} className="flex-[2] bg-emerald-500 hover:bg-emerald-600 text-slate-900 h-20 rounded-3xl font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-emerald-100 transition-all active:scale-95">
                          <Play size={24} fill="currentColor" /> NEXT TURN
                        </button>
                        <button className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-400 h-20 rounded-3xl flex items-center justify-center transition-all"><SkipForward size={24} /></button>
                     </div>
                     <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
                  </section>

                  <section className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-50">
                     <h3 className="font-black text-slate-800 mb-8 uppercase text-[10px] tracking-widest flex items-center gap-2">
                        <Users size={16} className="text-blue-500"/> Upcoming Visitors
                     </h3>
                     <div className="space-y-4">
                       {activeQueue.map((user, i) => (
                         <div key={user.id || i} className="flex items-center justify-between p-6 bg-slate-50 rounded-3xl border border-transparent hover:border-slate-200 transition-all">
                           <div className="flex items-center gap-4">
                              <div className="h-12 w-12 bg-white rounded-2xl flex items-center justify-center font-black text-slate-400 shadow-sm">{i + 1}</div>
                              <div><p className="font-black text-slate-800 text-lg">#{user.token} — {user.userName}</p></div>
                           </div>
                           <span className="text-[10px] font-black text-slate-300 uppercase">Waiting</span>
                         </div>
                       ))}
                       {activeQueue.length === 0 && <p className="text-center py-10 text-slate-300 font-bold italic">Waiting for visitors...</p>}
                     </div>
                  </section>
                </div>

                <div className="xl:col-span-4">
                   <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                     <h4 className="text-xl font-black mb-6">System Health</h4>
                     <HealthMetric label="Efficiency" percentage={92} color="bg-emerald-500" />
                     <div className="absolute top-0 right-0 p-4 opacity-10"><TrendingUp size={80}/></div>
                   </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: ANALYTICS */}
          {activeTab === 'analytics' && (
            <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
               <Analytics />
            </motion.div>
          )}

          {/* TAB 3: SETTINGS (Original Simple Design) */}
          {activeTab === 'settings' && (
             <motion.div key="settings" className="p-6 lg:p-12" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                <div className="flex justify-between items-end mb-10">
                   <div>
                      <h2 className="text-4xl font-black text-slate-800 mb-2 tracking-tight">Ecosystem Config</h2>
                      <p className="text-slate-400 font-bold">Manage your business identity and slot logic.</p>
                   </div>
                   <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                      <CheckCircle2 size={14}/> Profile Synced
                   </div>
                </div>

                <div className="bg-white rounded-[3.5rem] p-12 shadow-xl border border-slate-50 space-y-12">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-6">
                         <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center"><Building2 size={24}/></div>
                            <div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Business Name</p>
                               <p className="text-xl font-black text-slate-800">{businessProfile.businessName || 'Not Set'}</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center"><MapPin size={24}/></div>
                            <div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Location</p>
                               <p className="text-sm font-bold text-slate-600">{businessProfile.address || 'No Address Provided'}</p>
                            </div>
                         </div>
                      </div>

                      <div className="space-y-6">
                         <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center"><Briefcase size={24}/></div>
                            <div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</p>
                               <p className="text-sm font-bold text-slate-600">{businessProfile.category || 'General Service'}</p>
                            </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-slate-100 text-slate-600 rounded-2xl flex items-center justify-center"><Clock size={24}/></div>
                            <div>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Operating Hours</p>
                               <p className="text-sm font-bold text-slate-600">{businessProfile.operatingHours?.open} — {businessProfile.operatingHours?.close}</p>
                            </div>
                         </div>
                      </div>
                   </div>

                   <div className="pt-10 border-t border-slate-100 flex flex-col items-center text-center">
                      <h4 className="text-xl font-black text-slate-800 mb-2">Need to make changes?</h4>
                      <p className="text-slate-400 text-sm mb-8 max-w-sm">Access the full setup wizard to edit your slot capacity, holidays, and branding.</p>
                      
                      <button 
                        onClick={handleGoToUpdate}
                        className="group bg-slate-900 text-white px-10 py-5 rounded-3xl font-black flex items-center gap-3 shadow-2xl transition-all hover:bg-emerald-500 hover:text-slate-900 active:scale-95"
                      >
                         <Edit3 size={20}/> UPDATE BUSINESS PROFILE <ArrowRight className="group-hover:translate-x-1 transition-transform" size={20}/>
                      </button>
                   </div>
                </div>
             </motion.div>
          )}

        </AnimatePresence>
      </main>
    </div>
  );
};

// --- HELPER COMPONENTS ---

const SidebarLink = ({ icon, label, active = false, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all ${active ? 'bg-emerald-500 text-slate-900 font-black shadow-lg shadow-emerald-500/20' : `text-slate-400 hover:bg-white/5`}`}>
    {icon}
    <span className="text-sm">{label}</span>
  </button>
);

const StatCard = ({ icon, label, value, sub }) => (
  <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-50 flex items-center gap-6">
    <div className="h-14 w-14 bg-slate-50 rounded-2xl flex items-center justify-center shadow-inner">
      {React.isValidElement(icon) ? React.cloneElement(icon, { size: 28 }) : null}
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-black text-slate-800 tracking-tighter">{value}</span>
        <span className="text-[10px] font-bold text-slate-400">{sub}</span>
      </div>
    </div>
  </div>
);

const HealthMetric = ({ label, percentage, color }) => (
  <div className="space-y-2">
    <div className="flex justify-between text-[10px] font-black uppercase text-slate-400"><span>{label}</span><span>{percentage}%</span></div>
    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
      <motion.div initial={{ width: 0 }} animate={{ width: `${percentage}%` }} className={`h-full ${color}`} />
    </div>
  </div>
);

export default BusinessDashboard;