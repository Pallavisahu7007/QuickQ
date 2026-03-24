import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Building2, ArrowRight } from 'lucide-react';

const AuthSelection = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Catch if the user clicked "Login" or "Get Started" on Landing page
  const mode = location.state?.initialMode || 'login';

  const handleChoice = (role) => {
    navigate('/auth', { 
      state: { 
        role: role, 
        initialMode: mode 
      } 
    });
  };

  return (
    <div className="h-[calc(100vh-80px)] w-full flex flex-col items-center justify-center bg-[#F8FAFC] p-6">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-black text-slate-900 mb-2">Join QuickQ</h1>
        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">Select your account type</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        {/* VISITOR CARD */}
        <motion.div 
          whileHover={{ y: -10 }}
          onClick={() => handleChoice('user')}
          className="bg-white p-10 rounded-[3rem] shadow-xl shadow-slate-200/50 border-2 border-transparent hover:border-blue-500 cursor-pointer transition-all"
        >
          <div className="h-16 w-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-6">
            <User size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-800 mb-2">I'm a Visitor</h2>
          <p className="text-slate-500 text-sm mb-6">Join queues virtually and save time at hospitals or banks.</p>
          <div className="flex items-center gap-2 text-blue-600 font-black text-[10px] uppercase tracking-widest">
            Enter <ArrowRight size={16} />
          </div>
        </motion.div>

        {/* PARTNER CARD */}
        <motion.div 
          whileHover={{ y: -10 }}
          onClick={() => handleChoice('business')}
          className="bg-slate-900 p-10 rounded-[3rem] shadow-2xl shadow-slate-900/20 border-2 border-transparent hover:border-emerald-500 cursor-pointer transition-all"
        >
          <div className="h-16 w-16 bg-emerald-500/10 text-emerald-500 rounded-2xl flex items-center justify-center mb-6">
            <Building2 size={32} />
          </div>
          <h2 className="text-2xl font-black text-white mb-2">I'm a Partner</h2>
          <p className="text-slate-400 text-sm mb-6">Manage your facility queue and update visitors in real-time.</p>
          <div className="flex items-center gap-2 text-emerald-400 font-black text-[10px] uppercase tracking-widest">
            Enter <ArrowRight size={16} />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthSelection;