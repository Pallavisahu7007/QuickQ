import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  UserPlus, Search, CalendarCheck, Navigation, 
  BellRing, ChevronRight, ArrowLeft, BarChart3, 
  Users, ShieldCheck, Smartphone, Zap
} from 'lucide-react';

const Features = () => {
  const navigate = useNavigate();
  const [view, setView] = useState('visitor'); // 'visitor' or 'partner'

  const visitorSteps = [
    { title: "Join the Platform", desc: "Quickly sign up to access personalized queue management.", icon: <UserPlus />, color: "bg-blue-50 text-blue-600" },
    { title: "Find Your Service", desc: "Search for hospitals or banks and check live wait times.", icon: <Search />, color: "bg-emerald-50 text-emerald-600" },
    { title: "Book a Digital Slot", desc: "Select a time and get your digital token instantly.", icon: <CalendarCheck />, color: "bg-orange-50 text-orange-600" },
    { title: "Live Tracking", desc: "Track your position. We'll tell you exactly when to leave.", icon: <Navigation />, color: "bg-purple-50 text-purple-600" },
    { title: "Instant Check-in", desc: "Get notified when it's your turn and proceed to the counter.", icon: <BellRing />, color: "bg-red-50 text-red-600" }
  ];

  const partnerSteps = [
    { title: "Register Business", desc: "Set up your facility, counters, and opening hours.", icon: <Smartphone />, color: "bg-emerald-50 text-emerald-600" },
    { title: "Live Dashboard", desc: "See every person in your queue in a real-time stream.", icon: <Users />, color: "bg-blue-50 text-blue-600" },
    { title: "Next-Turn Logic", desc: "Call the next visitor with one click. No more shouting names.", icon: <Zap />, color: "bg-orange-50 text-orange-600" },
    { title: "Deep Analytics", desc: "Track peak hours and staff efficiency automatically.", icon: <BarChart3 />, color: "bg-purple-50 text-purple-600" },
    { title: "Emergency Mode", desc: "Instantly prioritize critical cases at the top of the queue.", icon: <ShieldCheck />, color: "bg-red-50 text-red-600" }
  ];

  const activeSteps = view === 'visitor' ? visitorSteps : partnerSteps;

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-[#F8FAFC] p-6 pb-20 overflow-x-hidden">
      
      {/* NAVIGATION */}
      <div className="w-full max-w-2xl flex justify-between items-center mb-10">
        <button onClick={() => navigate('/')} className="p-3 bg-white rounded-2xl shadow-sm text-slate-400 hover:text-blue-600 transition-colors">
          <ArrowLeft size={20} />
        </button>
        
        {/* ROLE SWITCHER */}
        <div className="bg-slate-200/50 p-1 rounded-2xl flex gap-1">
          <button 
            onClick={() => setView('visitor')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'visitor' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
          >
            Visitor
          </button>
          <button 
            onClick={() => setView('partner')}
            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${view === 'partner' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}
          >
            Partner
          </button>
        </div>
      </div>

      {/* HEADER */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-slate-800 tracking-tight leading-tight">
          How QuickQ Works <br /> for <span className={view === 'visitor' ? 'text-blue-600' : 'text-emerald-600'}>{view === 'visitor' ? 'Visitors' : 'Partners'}</span>
        </h1>
        <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mt-4">The Complete Virtual Ecosystem</p>
      </div>

      {/* STEPS */}
      <div className="w-full max-w-2xl space-y-4">
        <AnimatePresence mode="wait">
          <motion.div 
            key={view}
            initial={{ opacity: 0, x: view === 'visitor' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: view === 'visitor' ? 20 : -20 }}
            className="space-y-4"
          >
            {activeSteps.map((step, index) => (
              <div 
                key={index}
                className="relative flex items-start gap-6 bg-white p-6 rounded-[32px] border border-slate-50 shadow-sm group hover:border-blue-100 transition-all"
              >
                <div className="absolute -left-2 -top-2 h-8 w-8 bg-slate-900 text-white rounded-full flex items-center justify-center text-[10px] font-black shadow-xl">
                  0{index + 1}
                </div>

                <div className={`h-14 w-14 rounded-2xl flex items-center justify-center flex-shrink-0 ${step.color} group-hover:rotate-12 transition-transform`}>
                  {React.cloneElement(step.icon, { size: 28 })}
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-black text-slate-800 flex items-center gap-2">
                    {step.title}
                    <ChevronRight size={16} className="text-slate-200 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                  </h3>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed mt-1">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
        
        {/* CALL TO ACTION */}
        <motion.div className="pt-12 text-center">
          <button 
            onClick={() => navigate('/select-role')}
            className={`w-full text-white py-6 rounded-[2.5rem] font-black shadow-2xl transition-all active:scale-95 text-lg ${view === 'visitor' ? 'bg-blue-600 shadow-blue-100' : 'bg-emerald-600 shadow-emerald-100'}`}
          >
            {view === 'visitor' ? 'Start Your First Queue' : 'Register Your Business'}
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Features;