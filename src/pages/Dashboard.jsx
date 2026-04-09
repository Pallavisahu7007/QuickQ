import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Clock, MapPin, Languages, User, History, Zap, Loader2, Plus, X, 
  HeartPulse, Calendar, Settings, Navigation, ShieldCheck, 
  TrendingUp, Radio, Share2, Bell, LogOut, ChevronRight, Activity, LayoutDashboard,
  HelpCircle, Fingerprint, Award, Verified, Mail, Phone, MessageSquare
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import toast from 'react-hot-toast';

const translations = {
  en: {
    welcome: "Welcome back,",
    live: "Live Tracking",
    history: "My History",
    settings: "Settings",
    support: "Help Center",
    token: "Current Token",
    serving: "Now Serving",
    wait: "Est. Wait",
    dist: "Distance",
    logout: "Sign Out",
    idleQuote: "Skip the Jodhpur traffic, book a slot now."
  },
  hi: {
    welcome: "स्वागत है,",
    live: "लाइव ट्रैकिंग",
    history: "मेरा इतिहास",
    settings: "सेटिंग्स",
    support: "सहायता केंद्र",
    token: "वर्तमान टोकन",
    serving: "अभी सेवा",
    wait: "समय",
    dist: "दूरी",
    logout: "लॉग आउट",
    idleQuote: "जोधपुर की गर्मी और ट्रैफिक से बचें—आपकी प्राथमिकता वाली बारी यहाँ से शुरू होती है।"
  }
};

const Dashboard = () => {
  const { user, userData, userLocation, loading } = useAuth();
  const navigate = useNavigate();
  
  const [activeTab, setActiveTab] = useState('live'); 
  const [lang, setLang] = useState('en');
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [liveDistance, setLiveDistance] = useState("--");

  const [formData, setFormData] = useState({
    fullName: '', bloodGroup: '', age: '', email: ''
  });

  const t = translations[lang];
  const b = userData?.activeBooking;
  const userName = userData?.fullName || user?.displayName || "User";
  const isVerified = userData?.profileCompleted;

  useEffect(() => {
    if (userData) {
      setFormData({
        fullName: userData.fullName || '',
        bloodGroup: userData.bloodGroup || '',
        age: userData.age || '',
        email: userData.email || user?.email || ''
      });
    }
  }, [userData, user]);

  useEffect(() => {
    if (userLocation && b?.locationCoords) {
      const R = 6371;
      const dLat = (b.locationCoords.lat - userLocation.lat) * Math.PI / 180;
      const dLon = (b.locationCoords.lng - userLocation.lng) * Math.PI / 180;
      const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                Math.cos(userLocation.lat * Math.PI / 180) * Math.cos(b.locationCoords.lat * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
      setLiveDistance((R * c).toFixed(1));
    }
  }, [userLocation, b]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!user?.uid) return;
    setIsSyncing(true);
    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, { ...formData, profileCompleted: true });
      toast.success("Identity Profile Updated");
      setShowProfileModal(false);
    } catch (error) { 
      toast.error("Failed to update profile"); 
    } finally { 
      setIsSyncing(false); 
    }
  };

  if (loading || !userData) return <LoadingScreen />;

  return (
    <div className="flex h-screen w-full bg-[#F8FAFC] overflow-hidden font-sans text-slate-800">
      
      {/* SIDEBAR - Compact Font */}
      <aside className="hidden md:flex flex-col w-60 bg-white border-r border-slate-200 shrink-0 shadow-sm">
        

        <nav className="flex-1 px-4 space-y-1.5">
          <SidebarLink icon={LayoutDashboard} label={t.live} active={activeTab === 'live'} onClick={() => setActiveTab('live')} />
          <SidebarLink icon={History} label={t.history} active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
          <SidebarLink icon={Settings} label={t.settings} active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
          <SidebarLink icon={HelpCircle} label={t.support} active={activeTab === 'support'} onClick={() => setActiveTab('support')} />
        </nav>

        <div className="p-5 border-t border-slate-50">
          <button onClick={() => auth.signOut()} className="flex items-center gap-3 w-full p-3.5 text-red-500 font-bold text-[11px] uppercase tracking-widest hover:bg-red-50 rounded-2xl transition-all">
            <LogOut size={16} /> {t.logout}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* HEADER */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 shrink-0 z-40">
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">{t.welcome}</p>
            <div className="flex items-center gap-2">
               <h2 className="text-xl font-black text-slate-900 leading-none">{userName}</h2>
               {isVerified && <Verified size={16} className="text-blue-500" fill="currentColor" />}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
              <MapPin size={12} className="text-blue-600" />
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-tight">Jodhpur, RJ</span>
            </div>
            <button onClick={() => setLang(l => l === 'en' ? 'hi' : 'en')} className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-all text-[10px] font-black uppercase text-slate-600">
              <Languages size={14} className="text-blue-600" /> {lang === 'en' ? 'हिन्दी' : 'English'}
            </button>
            
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === 'live' && (
              <motion.div initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className="max-w-6xl mx-auto space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  
                  <div className="lg:col-span-8 space-y-6">
                    {/* TICKET CARD */}
                    <div className="bg-white rounded-[32px] p-8 border border-slate-200 shadow-xl shadow-slate-200/20 relative overflow-hidden">
                      <div className="flex justify-between items-center mb-10 relative z-10">
                        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-lg border border-slate-100">
                          <div className={`h-2 w-2 rounded-full ${b ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{b ? 'Live Session' : 'Standby'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase">
                          <Navigation size={14} fill="currentColor" /> Live Feed
                        </div>
                      </div>

                      <h2 className="text-4xl font-black text-slate-900 mb-2 leading-tight tracking-tight">{b?.placeName || "No Active Tokens"}</h2>
                      <p className="text-base font-bold text-slate-400 mb-10 max-w-lg">{b ? `${b.category} • ${b.service}` : t.idleQuote}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
                        <StatusBox label={t.token} value={b?.token || "--"} icon={TrendingUp} />
                        <StatusBox label={t.serving} value={b ? `#${parseInt(b.token) - 3}` : "--"} icon={Radio} />
                        <StatusBox label={t.wait} value={b?.time || "--"} icon={Clock} />
                        <StatusBox label={t.dist} value={b ? `${liveDistance}km` : "--"} icon={MapPin} />
                      </div>

                      <div className="flex flex-col sm:flex-row gap-4">
                        <button onClick={() => navigate('/book-slot')} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-black text-base flex items-center justify-center gap-3 shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95">
                          <Plus size={22} strokeWidth={3} /> Get a Token
                        </button>
                        {b && (
                          <button onClick={() => window.open(`https://www.google.com/maps/search/?api=1&query=${b.locationCoords?.lat},${b.locationCoords?.lng}`)} className="flex-1 py-4 bg-white border-2 border-slate-100 text-slate-900 rounded-2xl font-black text-base flex items-center justify-center gap-3 hover:bg-slate-50 transition-all">
                            <Navigation size={20} className="text-blue-600" /> Open Maps
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      <AnalyticsCard icon={Activity} label="Visit Logs" value={userData?.history?.length || "0"} sub="Queue Stats" color="text-blue-600" />
                      <AnalyticsCard icon={ShieldCheck} label="Account Rank" value="Elite" sub="Priority Verified" color="text-emerald-500" />
                    </div>
                  </div>

                  {/* SIDEBAR PANEL */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className={`p-8 rounded-[32px] border-2 transition-all duration-500 ${isVerified ? 'bg-slate-900 border-slate-800 text-white shadow-2xl' : 'bg-white border-blue-50 shadow-sm'}`}>
                      <div className={`h-12 w-12 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${isVerified ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-600'}`}>
                        {isVerified ? <Award size={24} /> : <Fingerprint size={24} />}
                      </div>
                      <h4 className="text-lg font-black mb-2 leading-none">{isVerified ? "Identity Profile" : "Verify Profile"}</h4>
                      <p className={`text-xs mb-8 leading-relaxed font-medium ${isVerified ? 'text-slate-400' : 'text-slate-500'}`}>{isVerified ? "Identity profile is active. Priority admissions are enabled for your account." : "Set up your identity profile to unlock elite slot access at AIIMS and Govt. centers."}</p>
                      <button onClick={() => setShowProfileModal(true)} className={`w-full py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${isVerified ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-blue-600 text-white shadow-lg shadow-blue-100 hover:bg-blue-700'}`}>
                        {isVerified ? "Manage Profile" : "Start Now"}
                      </button>
                    </div>

                    <div className="bg-white p-7 rounded-[32px] border border-slate-200 shadow-sm">
                      <h4 className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-6">Quick Actions</h4>
                      <div className="space-y-2">
                        <ActionRow label="Share Live Status" icon={Share2} />
                        <ActionRow label="Sync Calendar Hub" icon={Calendar} />
                        <ActionRow label="Security Preferences" icon={ShieldCheck} onClick={() => setActiveTab('settings')} />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto space-y-4 pb-10">
                <h2 className="text-3xl font-black text-slate-900 mb-8">Activity Log</h2>
                {userData.history?.length > 0 ? [...userData.history].reverse().map((item, i) => (
                  <div key={i} className="bg-white border border-slate-200 p-5 rounded-3xl flex items-center justify-between hover:border-blue-400 transition-all shadow-sm">
                    <div className="flex items-center gap-5">
                      <div className="h-12 w-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center border border-slate-100"><History size={22}/></div>
                      <div>
                        <p className="font-bold text-slate-800 text-lg leading-tight">{item.serviceName}</p>
                        <p className="text-xs text-slate-400 font-bold uppercase mt-1">{item.place} • {item.date}</p>
                      </div>
                    </div>
                    <div className="text-right bg-slate-50 px-4 py-2 rounded-2xl">
                      <p className="font-black text-slate-900 text-lg leading-none mb-1">#{item.token}</p>
                      <span className="text-[10px] font-black text-emerald-500 uppercase">Success</span>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-24 bg-white rounded-[40px] border-2 border-dashed border-slate-100">
                    <History className="mx-auto text-slate-200 mb-4" size={48} />
                    <p className="text-slate-400 font-black uppercase text-xs tracking-widest">Awaiting your first registration</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-6 pb-10">
                <h2 className="text-3xl font-black text-slate-900 mb-10">Settings</h2>
                <div className="bg-white rounded-[40px] border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
                  <SettingsToggle label="Push Notifications" icon={Bell} active />
                  <SettingsToggle label="Real-time Location" icon={Navigation} active />
                  <SettingsToggle label="Two-Factor Security" icon={Fingerprint} />
                </div>
              </motion.div>
            )}

            {activeTab === 'support' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-3xl mx-auto space-y-8 pb-10">
                <h2 className="text-3xl font-black text-slate-900 mb-2">Help Center</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-8 text-center">
                  <SupportCard title="Support Chat" desc="Average 5 min response" icon={MessageSquare} />
                  <SupportCard title="Redeem Rewards" icon={TrendingUp} desc="Redeem QuickQ points" />
                  <SupportCard title="FAQ Hub" icon={HelpCircle} desc="Common questions answered" />
                  <SupportCard title="Hotline" icon={Phone} desc="Urgent assistance" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <AnimatePresence>
        {showProfileModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 text-center">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowProfileModal(false)} className="absolute inset-0 bg-slate-950/40 backdrop-blur-md" />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white w-full max-w-lg rounded-[50px] relative z-10 p-12 shadow-2xl overflow-hidden">
              <div className="flex justify-between items-center mb-10">
                <h3 className="text-2xl font-black text-slate-900">Identity Profile</h3>
                <button onClick={() => setShowProfileModal(false)} className="h-10 w-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 hover:text-red-500 transition-all"><X size={20}/></button>
              </div>
              <form onSubmit={handleUpdateProfile} className="space-y-5">
                <InputBox label="Full Name" value={formData.fullName} onChange={(v) => setFormData({...formData, fullName: v})} placeholder={userName} icon={User} />
                <div className="grid grid-cols-2 gap-5 text-left">
                  <div className="space-y-2"><label className="text-[10px] font-black text-slate-400 uppercase ml-3">Blood Group</label>
                  <select value={formData.bloodGroup} onChange={(e) => setFormData({...formData, bloodGroup: e.target.value})} className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:border-blue-600 transition-all"><option value="">Select</option>{['A+', 'B+', 'O+', 'AB+'].map(bg => <option key={bg} value={bg}>{bg}</option>)}</select></div>
                  <InputBox label="Age" type="number" value={formData.age} onChange={(v) => setFormData({...formData, age: v})} placeholder="24" icon={TrendingUp} />
                </div>
                <InputBox label="Verified Email" value={formData.email} onChange={(v) => setFormData({...formData, email: v})} icon={Mail} />
                <button type="submit" disabled={isSyncing} className="w-full py-4.5 bg-slate-900 text-white rounded-2xl font-black text-base shadow-xl mt-6 active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50">{isSyncing ? <Loader2 className="animate-spin" size={20} /> : "Update Identity"}</button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- COMPONENTS ---

const SidebarLink = ({ icon: Icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center gap-4 p-4 rounded-2xl font-black transition-all text-left ${active ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-800'}`}>
    <Icon size={20} strokeWidth={active ? 3 : 2} />
    <span className="text-[13px] tracking-tight">{label}</span>
  </button>
);

const StatusBox = ({ icon: Icon, label, value }) => (
  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
    <Icon size={18} className="text-blue-600 mb-2" />
    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-sm font-black text-slate-900">{value}</p>
  </div>
);

const AnalyticsCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="bg-white p-7 rounded-[32px] border border-slate-200 flex items-center gap-5 shadow-sm">
    <div className={`h-12 w-12 bg-slate-50 rounded-2xl flex items-center justify-center ${color}`}><Icon size={22}/></div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1.5">{label}</p>
      <p className="text-2xl font-black text-slate-900 leading-none mb-1.5">{value}</p>
      <p className="text-[10px] font-bold text-emerald-500 uppercase">{sub}</p>
    </div>
  </div>
);

const ActionRow = ({ label, icon: Icon, onClick }) => (
  <button onClick={onClick} className="w-full flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-blue-50 transition-all border border-transparent hover:border-blue-100 text-left">
    <div className="flex items-center gap-4">
      <Icon size={16} className="text-slate-400" />
      <span className="text-[12px] font-bold text-slate-600">{label}</span>
    </div>
    <ChevronRight size={14} className="text-slate-300" />
  </button>
);

const SettingsToggle = ({ label, icon: Icon, active }) => (
  <div className="flex items-center justify-between p-6 hover:bg-slate-50 transition-all cursor-pointer">
    <div className="flex items-center gap-5">
      <div className="h-12 w-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 shadow-inner"><Icon size={24}/></div>
      <span className="font-black text-slate-700 text-sm uppercase tracking-tight">{label}</span>
    </div>
    <div className={`w-14 h-7 rounded-full p-1 transition-all ${active ? 'bg-blue-600' : 'bg-slate-200'}`}>
      <div className={`h-5 w-5 bg-white rounded-full shadow-sm transition-all ${active ? 'translate-x-7' : 'translate-x-0'}`} />
    </div>
  </div>
);

const SupportCard = ({ title, icon: Icon, desc }) => (
  <div className="p-8 bg-white border border-slate-200 rounded-[40px] hover:border-blue-400 transition-all cursor-pointer group shadow-sm text-center">
    <div className="h-12 w-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-5 group-hover:bg-blue-600 group-hover:text-white transition-all mx-auto"><Icon size={26}/></div>
    <h4 className="text-lg font-black text-slate-800">{title}</h4>
    <p className="text-[12px] text-slate-400 font-bold mt-2">{desc}</p>
  </div>
);

const InputBox = ({ label, value, onChange, placeholder, icon: Icon, type="text" }) => (
  <div className="space-y-1.5 text-left">
    <label className="text-[10px] font-black text-slate-400 uppercase ml-4">{label}</label>
    <div className="relative">
      {Icon && <Icon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={18} />}
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`w-full ${Icon ? 'pl-14' : 'px-6'} py-3.5 bg-slate-50 border border-slate-200 rounded-2xl font-bold text-slate-900 outline-none focus:border-blue-600 text-[13px]`} />
    </div>
  </div>
);

const LoadingScreen = () => (
  <div className="h-screen w-full flex flex-col items-center justify-center bg-white text-center">
    <Loader2 className="animate-spin text-blue-600 mb-6" size={56} />
    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">Establish Connection...</p>
  </div>
);

export default Dashboard;