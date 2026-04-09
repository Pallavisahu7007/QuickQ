import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Users, UserCheck, Clock, AlertCircle, Play, BarChart3, Settings, 
  LogOut, User, TrendingUp, Edit3, MapPin, Loader2, CheckCircle2, 
  SkipForward, Building2, Briefcase, Zap, Activity, ShieldCheck, 
  MoreVertical, ChevronRight, Volume2, Monitor, Coffee, Search, Filter, FileText,
  Crown, Sparkles, Rocket
} from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, onSnapshot, updateDoc, increment } from 'firebase/firestore';
import toast from 'react-hot-toast';

// IMPORT: Analytics component
import Analytics from './Analytics'; 

const BusinessDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('live'); 
  const [isDataLoaded, setIsDataLoaded] = useState(false); 
  const [isCounterPaused, setIsCounterPaused] = useState(false);
  
  const [activeQueue, setActiveQueue] = useState([]);
  const [currentTicket, setCurrentTicket] = useState(null);
  const [stats, setStats] = useState({ totalServed: 0, avgWait: "12m", efficiency: 98 });
  
  const [businessProfile, setBusinessProfile] = useState({
    businessName: 'Business Dashboard',
    category: '',
    address: '',
    isPro: false,
    operatingHours: { open: '09:00', close: '18:00' }
  });

  useEffect(() => {
    const unsubAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        const unsubData = onSnapshot(doc(db, "businesses", user.uid), (doc) => {
          if (doc.exists()) {
            const data = doc.data();
            setActiveQueue(data.queue || []);
            setCurrentTicket(data.currentlyServing || null);
            setBusinessProfile(prev => ({ ...prev, ...data }));
            setStats(prev => ({ ...prev, totalServed: data.totalServed || 0 }));
            setIsDataLoaded(true); 
          }
        });
        return () => unsubData();
      } else {
        navigate('/login');
      }
    });
    return () => unsubAuth();
  }, [navigate]);

  const callNext = async () => {
    if (activeQueue.length === 0) return toast.error("No one is waiting!");
    if (isCounterPaused) return toast.error("Counter is on break");
    
    const nextUser = activeQueue[0];
    const newQueue = activeQueue.slice(1);

    try {
      await updateDoc(doc(db, "businesses", auth.currentUser.uid), {
        currentlyServing: nextUser,
        queue: newQueue,
        totalServed: increment(1)
      });
      toast.success(`Now Calling: ${nextUser.token}`);
    } catch (err) { toast.error("Something went wrong"); }
  };

  if (!isDataLoaded) return <LoadingScreen />;

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC] overflow-hidden font-sans text-slate-800">
      
      {/* --- SIDEBAR --- */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0F172A] shrink-0 z-50">
        

        <nav className="flex-1 px-3 space-y-1 mt-4">
          <SidebarLink icon={<Monitor size={18}/>} label="Live Queue" active={activeTab === 'live'} onClick={() => setActiveTab('live')} />
          <SidebarLink icon={<BarChart3 size={18}/>} label="Reports" active={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
          <SidebarLink icon={<Settings size={18}/>} label="Settings" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
        </nav>

        {/* --- UPGRADE SECTION --- */}
        {!businessProfile.isPro && (
          <div className="mx-4 mb-4 p-4 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl relative overflow-hidden group cursor-pointer" onClick={() => setActiveTab('settings')}>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2 text-white">
                <Crown size={14} className="text-yellow-400 fill-yellow-400" />
                <span className="text-[10px] font-black uppercase tracking-wider">Upgrade to Pro</span>
              </div>
              <p className="text-[10px] text-blue-100 font-bold leading-tight mb-3">Unlock AI analytics & priority SMS alerts.</p>
              <button className="w-full py-2 bg-white text-blue-600 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-blue-50 transition-colors">Learn More</button>
            </div>
            <Sparkles className="absolute -bottom-2 -right-2 text-white/10 group-hover:scale-110 transition-transform" size={60} />
          </div>
        )}

        <div className="p-5 border-t border-white/5">
          <button onClick={() => auth.signOut()} className="flex items-center gap-3 w-full p-3 text-slate-500 font-bold text-[11px] uppercase tracking-widest hover:text-red-400 transition-all">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* --- HEADER --- */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-40">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400">
              <Building2 size={18} />
            </div>
            <h2 className="text-lg font-black text-slate-900 leading-none">{businessProfile.businessName}</h2>
          </div>

          <div className="flex items-center gap-4">
             {businessProfile.isPro && <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-[9px] font-black uppercase flex items-center gap-1.5"><Crown size={10} fill="currentColor"/> PRO MEMBER</span>}
            <div className="bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 flex items-center gap-2">
              <div className="h-1.5 w-1.5 bg-emerald-500 rounded-full" />
              <span className="text-[10px] font-black text-emerald-700 uppercase tracking-widest">Online</span>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-[#F8FAFC]">
          <AnimatePresence mode="wait">
            
            {activeTab === 'live' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto space-y-6 pb-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <QuickStat label="Waiting" value={activeQueue.length} icon={<Users size={18} className="text-blue-500"/>} />
                  <QuickStat label="Served" value={stats.totalServed} icon={<CheckCircle2 size={18} className="text-emerald-500"/>} />
                  <QuickStat label="Wait" value={stats.avgWait} icon={<Clock size={18} className="text-purple-500"/>} />
                  <QuickStat label="Score" value={`${stats.efficiency}%`} icon={<TrendingUp size={18} className="text-orange-500"/>} />
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                  <div className="xl:col-span-8 space-y-6">
                    <section className="bg-white rounded-[2.5rem] p-10 shadow-xl border border-slate-200 text-center relative overflow-hidden group">
                      {isCounterPaused && (
                        <div className="absolute inset-0 z-20 bg-white/70 backdrop-blur-md flex flex-col items-center justify-center text-center">
                           <div className="bg-slate-900 text-white p-5 rounded-full mb-3"><Coffee size={32}/></div>
                           <h3 className="text-xl font-black text-slate-900">Desk is on break</h3>
                        </div>
                      )}
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-6">Serving Token</p>
                      <h2 className="text-[10rem] font-black text-slate-900 leading-none tracking-tighter mb-8">
                        {currentTicket ? `#${currentTicket.token.replace('Q-','')}` : "---"}
                      </h2>
                      <div className="flex items-center justify-center gap-3 mb-10">
                         <div className="px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold flex items-center gap-3 shadow-lg">
                            <User size={18} className="text-emerald-400" />
                            {currentTicket ? currentTicket.userName : "Idle"}
                         </div>
                      </div>
                      <div className="flex gap-4 max-w-md mx-auto">
                        <button onClick={callNext} className="flex-[2] bg-emerald-500 hover:bg-emerald-600 text-slate-900 h-20 rounded-3xl font-black text-xl flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-all">
                          <Volume2 size={24} fill="currentColor" /> CALL NEXT
                        </button>
                        <button className="flex-1 bg-slate-50 border border-slate-200 text-slate-400 h-20 rounded-3xl flex items-center justify-center hover:bg-white transition-all active:scale-95">
                          <SkipForward size={24} />
                        </button>
                      </div>
                    </section>

                    <section className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm">
                       <h3 className="text-lg font-black mb-8 flex items-center gap-3 px-2">People in Line</h3>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {activeQueue.map((item, i) => (
                            <div key={i} className="p-4 bg-slate-50 rounded-2xl border border-transparent hover:border-blue-200 transition-all flex items-center justify-between group">
                               <div className="flex items-center gap-4">
                                  <div className="h-10 w-10 bg-white rounded-xl flex items-center justify-center font-black text-slate-400 shadow-sm text-sm">{i+1}</div>
                                  <div>
                                     <p className="font-black text-slate-800 text-sm">#{item.token}</p>
                                     <p className="text-[10px] font-bold text-slate-400 uppercase">{item.userName}</p>
                                  </div>
                               </div>
                               <ChevronRight size={16} className="text-slate-300" />
                            </div>
                          ))}
                          {activeQueue.length === 0 && <div className="col-span-full py-10 text-center text-slate-300 font-bold text-xs uppercase tracking-widest leading-loose">No one waiting</div>}
                       </div>
                    </section>
                  </div>

                  <div className="xl:col-span-4 space-y-6">
                    <div className="bg-[#0F172A] rounded-[2.5rem] p-8 text-white shadow-xl relative overflow-hidden">
                       <h4 className="text-lg font-black mb-6 flex items-center gap-3"><ShieldCheck className="text-emerald-500" size={20}/> Status</h4>
                       <HealthBar label="Service Speed" percentage={92} color="bg-emerald-500" />
                       <HealthBar label="Current Load" percentage={45} color="bg-blue-500" />
                       <TrendingUp className="absolute -bottom-10 -right-10 text-white/5" size={140} />
                    </div>

                    <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm">
                       <h4 className="text-[10px] font-black text-slate-400 uppercase mb-4 px-2 tracking-widest">Break Control</h4>
                       <button 
                        onClick={() => setIsCounterPaused(!isCounterPaused)}
                        className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${isCounterPaused ? 'bg-emerald-500 text-slate-900 shadow-lg shadow-emerald-200' : 'bg-slate-50 text-slate-600 border border-slate-100 hover:bg-white hover:border-slate-200'}`}
                       >
                         {isCounterPaused ? <><Play size={16}/> End Break</> : <><Coffee size={16}/> Start Break</>}
                       </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'analytics' && <Analytics />}
            {activeTab === 'settings' && <SettingsView profile={businessProfile} navigate={navigate} />}

          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

// --- HELPER COMPONENTS ---

const SidebarLink = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-3.5 px-5 py-4 rounded-xl transition-all text-left group ${active ? 'bg-emerald-500 text-slate-900 font-black shadow-lg shadow-emerald-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}>
    <span className={active ? 'text-slate-900' : 'text-emerald-500 transition-colors'}>{icon}</span>
    <span className="text-xs tracking-tight">{label}</span>
  </button>
);

const QuickStat = ({ label, value, icon }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
    <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100">{icon}</div>
    <div>
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">{label}</p>
      <p className="text-lg font-black text-slate-900 leading-none">{value}</p>
    </div>
  </div>
);

const HealthBar = ({ label, percentage, color }) => (
  <div className="space-y-1.5 mb-4">
    <div className="flex justify-between text-[9px] font-bold uppercase text-slate-400 tracking-widest"><span>{label}</span><span className="text-white">{percentage}%</span></div>
    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
      <motion.div initial={{ width: 0 }} animate={{ width: `${percentage}%` }} className={`h-full ${color}`} />
    </div>
  </div>
);

const SettingsView = ({ profile, navigate }) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto py-8 px-4 space-y-6">
    <h2 className="text-3xl font-black text-slate-900 mb-8 px-2 tracking-tight">System Configuration</h2>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
       <div className="md:col-span-2 bg-white rounded-[2.5rem] p-10 border border-slate-200 shadow-xl space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            <ConfigItem label="Business Name" value={profile.businessName} icon={<Building2 size={20} className="text-blue-500"/>} />
            <ConfigItem label="Category" value={profile.category} icon={<Briefcase size={20} className="text-emerald-500"/>} />
            <ConfigItem label="Location" value={profile.address} icon={<MapPin size={20} className="text-orange-500"/>} />
            <ConfigItem label="Operating Hours" value={`${profile.operatingHours?.open} - ${profile.operatingHours?.close}`} icon={<Clock size={20} className="text-purple-500"/>} />
          </div>
          <div className="pt-8 border-t border-slate-100 flex justify-center">
            <button onClick={() => navigate('/business-setup')} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-500 hover:text-slate-900 transition-all flex items-center gap-3">
              <Edit3 size={16}/> Edit Business Info
            </button>
          </div>
       </div>

       <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
          <Crown size={40} className="text-yellow-400 fill-yellow-400 mb-6" />
          <h3 className="text-xl font-black mb-3">Professional Suite</h3>
          <ul className="text-[11px] font-bold text-blue-100 space-y-3 mb-8">
            <li className="flex gap-2"><Sparkles size={14} className="shrink-0"/> Unlimited real-time tokens</li>
            <li className="flex gap-2"><Rocket size={14} className="shrink-0"/> Custom branding & logos</li>
            <li className="flex gap-2"><FileText size={14} className="shrink-0"/> Full visit history export</li>
          </ul>
          <button className="w-full py-4 bg-white text-blue-600 rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-transform">Get Pro Plan</button>
       </div>
    </div>
  </motion.div>
);

const ConfigItem = ({ label, value, icon }) => (
  <div className="flex items-start gap-4">
    <div className="h-10 w-10 bg-slate-50 rounded-xl flex items-center justify-center shrink-0 border border-slate-100">{icon}</div>
    <div className="space-y-0.5">
      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">{label}</p>
      <p className="text-base font-black text-slate-800 leading-tight">{value || '---'}</p>
    </div>
  </div>
);

const LoadingScreen = () => (
  <div className="h-screen w-full flex flex-col items-center justify-center bg-[#0F172A] text-center p-6">
    <Loader2 className="animate-spin text-emerald-500 mb-6" size={56} />
    <p className="text-emerald-500 font-black text-[10px] tracking-[0.4em] uppercase animate-pulse">Establishing Hub...</p>
  </div>
);

export default BusinessDashboard;