import React from 'react';
import { motion } from 'framer-motion';
import { Bell, Clock, CheckCircle, AlertCircle, Calendar } from 'lucide-react';

const Notifications = () => {
  const alerts = [
    { 
      id: 1, 
      type: 'urgent', 
      title: "It's your turn!", 
      desc: "Proceed to Counter 3 at City General Hospital now.", 
      time: "Just now", 
      icon: <Bell className="text-white" /> 
    },
    { 
      id: 2, 
      type: 'update', 
      title: "Booking Confirmed", 
      desc: "Your slot at National Bank is set for 2:30 PM.", 
      time: "1 hour ago", 
      icon: <CheckCircle className="text-emerald-500" /> 
    },
    { 
      id: 3, 
      type: 'reminder', 
      title: "Queue Delay", 
      desc: "Passport Office is experiencing a 15-min delay.", 
      time: "2 hours ago", 
      icon: <Clock className="text-blue-500" /> 
    },
  ];

  return (
    <div className="h-[calc(100dvh-80px)] w-full flex flex-col items-center bg-[#F8FAFC] overflow-hidden p-4">
      
      {/* 1. BRANDING - Centered & Responsive */}
      <div className="text-center mb-6 flex-shrink-0">
        <img src="/QL.png" alt="QuickQ" className="h-16 md:h-20 w-auto mx-auto mb-1 drop-shadow-md" />
        <h1 className="text-xl font-black text-blue-600 tracking-tighter uppercase">
          Activity Center
        </h1>
      </div>

      {/* 2. NOTIFICATIONS CONTAINER */}
      <div className="w-full max-w-lg flex-1 flex flex-col bg-white rounded-[40px] shadow-2xl border border-slate-50 overflow-hidden">
        <div className="p-6 border-b border-slate-50 flex justify-between items-center">
          <h2 className="font-black text-slate-800 text-lg">Notifications</h2>
          <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-[10px] font-black italic">
            3 NEW
          </span>
        </div>

        {/* 3. SCROLLABLE LIST AREA */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scroll">
          {alerts.map((alert) => (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              key={alert.id}
              className={`p-4 rounded-3xl border flex gap-4 transition-all ${
                alert.type === 'urgent' 
                ? 'bg-blue-600 border-blue-700 shadow-lg shadow-blue-100' 
                : 'bg-white border-slate-100'
              }`}
            >
              <div className={`h-12 w-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                alert.type === 'urgent' ? 'bg-white/20' : 'bg-slate-50'
              }`}>
                {alert.icon}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <h4 className={`font-bold text-sm ${alert.type === 'urgent' ? 'text-white' : 'text-slate-800'}`}>
                    {alert.title}
                  </h4>
                  <span className={`text-[10px] ${alert.type === 'urgent' ? 'text-white/70' : 'text-slate-400'}`}>
                    {alert.time}
                  </span>
                </div>
                <p className={`text-xs mt-1 leading-relaxed ${alert.type === 'urgent' ? 'text-white/90' : 'text-slate-500'}`}>
                  {alert.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* 4. FOOTER ACTION */}
        <div className="p-4 bg-slate-50 text-center">
          <button className="text-xs font-black text-slate-400 hover:text-blue-600 transition-colors">
            Mark all as read
          </button>
        </div>
      </div>
    </div>
  );
};

export default Notifications;