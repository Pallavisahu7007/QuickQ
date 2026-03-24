import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import { 
  Stethoscope, Building2, Landmark, ShoppingBag, ArrowRight, 
  ShieldCheck, Zap, Clock, UserPlus, Play, Activity, ChevronRight 
} from "lucide-react";

const Landing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  // 1. CAROUSEL CONTENT
  const slides = [
    {
      title: <>Queue Smarter, <br /> Live Better.</>,
      desc: "Stop wasting hours in lines. Join virtual queues and track your turn in real-time with QuickQ.",
      gradient: "from-blue-700 to-blue-900"
    },
    {
      title: <>Healthcare at <br /> Your Fingertips.</>,
      desc: "Priority access to medical centers. Receive live updates and notifications when it's almost your turn.",
      gradient: "from-indigo-600 to-blue-700"
    },
    {
      title: <>Seamless Banking <br /> Experience.</>,
      desc: "Skip the long bank lobby wait. Book your slot before you even leave your house.",
      gradient: "from-blue-600 to-slate-800"
    }
  ];

  // 2. AUTO-PLAY LOGIC
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const services = [
    { name: 'Hospitals', Icon: Stethoscope, promo: 'LIVE TRACKING', color: 'text-red-500', bg: 'bg-red-50' },
    { name: 'Banks', Icon: Landmark, promo: 'SKIP THE LINE', color: 'text-blue-500', bg: 'bg-blue-50' },
    { name: 'Govt Offices', Icon: Building2, promo: 'BOOK SLOTS', color: 'text-orange-500', bg: 'bg-orange-50' },
    { name: 'Retailers', Icon: ShoppingBag, promo: 'INSTANT Q', color: 'text-emerald-500', bg: 'bg-emerald-50' },
  ];

  const handleSectorClick = (sectorName) => {
    if (!user) {
      navigate('/select-role'); 
    } else {
      navigate('/book-slot', { state: { selectedCategory: sectorName } });
    }
  };

  return (
    <div className="h-[calc(100dvh-80px)] w-full overflow-y-auto bg-[#FBFDFF] custom-scrollbar overflow-x-hidden">
      
      {/* 1. DYNAMIC NETWORK TICKER */}
      <div className="bg-blue-600/5 py-2 overflow-hidden border-b border-blue-100/50">
        <motion.div 
          animate={{ x: [0, -1000] }}
          transition={{ repeat: Infinity, duration: 40, ease: "linear" }}
          className="flex whitespace-nowrap gap-12 text-[10px] font-black text-blue-600/60 uppercase tracking-[0.2em]"
        >
          <span>• 12,402 Active Users Today</span>
          <span>• Average Wait Time Saved: 42 mins</span>
          <span>• 150+ Partnered Centers Globally</span>
          <span>• System Status: Operational</span>
          <span>• Real-time Priority Queuing Active</span>
          <span>• 12,402 Active Users Today</span>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* 2. HERO SECTION (CAROUSEL FORM) */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="relative h-[450px] w-full group">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className={`absolute inset-0 bg-gradient-to-br ${slides[currentSlide].gradient} rounded-[3rem] p-10 text-white flex flex-col justify-center shadow-xl shadow-blue-900/20`}
              >
                <h1 className="text-4xl md:text-5xl font-black mb-4 leading-tight">
                  {slides[currentSlide].title}
                </h1>
                <p className="text-blue-100 mb-8 font-medium max-w-sm leading-relaxed">
                  {slides[currentSlide].desc}
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  {user ? (
                    <Link to="/dashboard" className="bg-orange-500 hover:bg-orange-600 text-white px-10 py-5 rounded-2xl font-black flex items-center justify-center gap-3 transition-all active:scale-95 shadow-lg shadow-orange-900/20 text-lg">
                      Go to Dashboard <ArrowRight size={22} />
                    </Link>
                  ) : (
                    <>
                      <Link to="/select-role" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-orange-900/20">
                        Get Started <UserPlus size={20} />
                      </Link>
                      <Link to="/features" className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-2xl font-black flex items-center justify-center transition-all">
                        Explore
                      </Link>
                    </>
                  )}
                </div>

                {/* DOT INDICATORS */}
                <div className="absolute bottom-8 left-10 flex gap-2">
                  {slides.map((_, i) => (
                    <div 
                      key={i} 
                      onClick={() => setCurrentSlide(i)}
                      className={`h-1.5 transition-all cursor-pointer rounded-full ${currentSlide === i ? 'w-8 bg-orange-400' : 'w-2 bg-white/30'}`} 
                    />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* RIGHT SIDE: NETWORK PULSE CARD */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-[3.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col justify-between overflow-hidden relative group h-full"
          >
            <div className="flex justify-between items-center mb-6">
              <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-2xl text-[11px] font-black flex items-center gap-2">
                <Activity size={14} className="animate-pulse" />
                NETWORK LIVE
              </div>
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-500">U{i}</div>
                ))}
                <div className="h-8 w-8 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-[8px] font-bold text-white">+12k</div>
              </div>
            </div>

            <div className="flex-1 space-y-6">
              <h3 className="text-xl font-black text-slate-800 tracking-tight">Ecosystem Activity</h3>
              <div className="space-y-4">
                <PulseItem Icon={Stethoscope} label="Medical Centers" status="84% Capacity" color="text-red-500" bgColor="bg-red-50" />
                <PulseItem Icon={Landmark} label="Banking Hubs" status="Normal Traffic" color="text-blue-500" bgColor="bg-blue-50" />
                <PulseItem Icon={Building2} label="Govt. Offices" status="High Volume" color="text-orange-500" bgColor="bg-orange-50" />
              </div>
            </div>

            <Link 
              to={user ? "/book-slot" : "/features"} 
              className="group mt-8 w-full bg-slate-900 text-white py-5 rounded-[2rem] font-black text-sm flex items-center justify-center gap-3 hover:bg-blue-600 transition-all active:scale-95 shadow-xl shadow-slate-200"
            >
              <Play size={18} className="fill-current group-hover:scale-110 transition-transform" /> 
              {user ? "Explore Partners" : "See How It Works"}
            </Link>
          </motion.div>
        </section>

        {/* 3. SERVICES SECTION */}
        <section className="mb-14">
          <div className="flex justify-between items-center mb-8 px-4">
            <div>
              <h2 className="text-3xl font-black text-slate-900">Explore Fields</h2>
              <p className="text-slate-400 font-bold text-sm">Real-time booking across all sectors</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {services.map((service, i) => (
              <motion.div 
                whileHover={{ y: -10 }}
                key={i} 
                onClick={() => handleSectorClick(service.name)}
                className="bg-white p-8 rounded-[3.5rem] shadow-sm border border-slate-50 flex flex-col items-center group cursor-pointer transition-all hover:shadow-2xl"
              >
                <div className={`p-6 rounded-[2.5rem] ${service.bg} ${service.color} mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all`}>
                  <service.Icon size={32} />
                </div>
                <h3 className="font-black text-slate-800 text-xl mb-1">{service.name}</h3>
                <span className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase">{service.promo}</span>
              </motion.div>
            ))}
          </div>
        </section>

        {/* 4. TRUST CARDS */}
        <section className="mt-10 mb-20 grid grid-cols-2 lg:grid-cols-4 gap-4 px-4">
          <TrustCard Icon={ShieldCheck} title="Secure" sub="Encrypted Data" color="bg-blue-50" iconColor="text-blue-600" />
          <TrustCard Icon={Zap} title="Instant" sub="Real-time Sync" color="bg-orange-50" iconColor="text-orange-500" />
          <TrustCard Icon={Clock} title="Accurate" sub="GPS Tracking" color="bg-emerald-50" iconColor="text-emerald-500" />
          <TrustCard Icon={UserPlus} title="Seamless" sub="No App Install" color="bg-purple-50" iconColor="text-purple-500" />
        </section>
      </div>
    </div>
  );
};

// --- HELPER COMPONENTS ---

const PulseItem = ({ Icon, label, status, color, bgColor }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className={`h-10 w-10 ${bgColor} ${color} rounded-xl flex items-center justify-center`}>
        <Icon size={18} />
      </div>
      <span className="text-sm font-bold text-slate-600">{label}</span>
    </div>
    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{status}</span>
  </div>
);

const TrustCard = ({ Icon, title, sub, color, iconColor }) => (
  <motion.div whileHover={{ y: -5 }} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center gap-4">
    <div className={`h-14 w-14 ${color} ${iconColor} rounded-2xl flex items-center justify-center flex-shrink-0`}>
      <Icon size={28} />
    </div>
    <div>
      <h4 className="text-sm font-black text-slate-800 leading-none mb-1">{title}</h4>
      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">{sub}</p>
    </div>
  </motion.div>
);

export default Landing;