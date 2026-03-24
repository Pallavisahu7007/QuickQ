import React from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, Users, Clock, Calendar, 
  ArrowUpRight, ArrowDownRight, Download, Filter 
} from 'lucide-react';

const Analytics = () => {
  // Mock Data for the chart
  const weeklyData = [
    { day: 'Mon', value: 45 },
    { day: 'Tue', value: 52 },
    { day: 'Wed', value: 38 },
    { day: 'Thu', value: 65 },
    { day: 'Fri', value: 89 },
    { day: 'Sat', value: 95 },
    { day: 'Sun', value: 20 },
  ];

  return (
    <div className="p-6 md:p-10 bg-[#F8FAFC] min-h-screen">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Ecosystem Insights</h1>
          <p className="text-slate-400 font-bold mt-1">Real-time performance metrics for your business.</p>
        </div>
        <div className="flex gap-3">
          <button className="bg-white border border-slate-200 px-5 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-sm hover:bg-slate-50 transition-all">
            <Filter size={16} /> Filter
          </button>
          <button className="bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2 shadow-xl hover:bg-emerald-500 transition-all">
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      {/* KPI GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <KPICard label="Total Visitors" value="1,284" trend="+12.5%" isUp icon={Users} color="text-blue-600" bg="bg-blue-50" />
        <KPICard label="Avg. Wait Time" value="14m" trend="-2.4m" isUp={false} icon={Clock} color="text-emerald-600" bg="bg-emerald-50" />
        <KPICard label="Peak Traffic" value="11:30 AM" trend="Stable" icon={TrendingUp} color="text-orange-600" bg="bg-orange-50" />
        <KPICard label="Retention" value="88%" trend="+4%" isUp icon={ArrowUpRight} color="text-purple-600" bg="bg-purple-50" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* MAIN CHART SECTION */}
        <div className="lg:col-span-8 bg-white p-8 rounded-[3.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-black text-slate-800 text-xl flex items-center gap-2">
               <Calendar size={20} className="text-blue-600" /> Weekly Traffic Flow
            </h3>
            <span className="text-[10px] font-black text-slate-400 uppercase bg-slate-50 px-3 py-1 rounded-full">Last 7 Days</span>
          </div>

          <div className="flex items-end justify-between h-64 gap-3">
            {weeklyData.map((data, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-4">
                <div className="w-full relative group">
                  <motion.div 
                    initial={{ height: 0 }} 
                    animate={{ height: `${data.value}%` }} 
                    transition={{ duration: 1, delay: i * 0.1 }}
                    className="bg-slate-100 group-hover:bg-blue-600 rounded-2xl w-full relative transition-colors cursor-pointer"
                  >
                     <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {data.value}
                     </div>
                  </motion.div>
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase">{data.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* SIDE PERFORMANCE PANEL */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
              <h4 className="text-lg font-black mb-6">Staff Efficiency</h4>
              <div className="flex justify-center mb-8">
                 <div className="relative h-40 w-40">
                    <svg className="w-full h-full transform -rotate-90">
                       <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-white/10" />
                       <motion.circle 
                          cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" 
                          strokeDasharray={440}
                          initial={{ strokeDashoffset: 440 }}
                          animate={{ strokeDashoffset: 440 - (440 * 0.92) }}
                          transition={{ duration: 1.5, ease: "easeOut" }}
                          className="text-emerald-500" 
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                       <span className="text-4xl font-black italic">92%</span>
                       <span className="text-[8px] font-black uppercase opacity-50">Excellent</span>
                    </div>
                 </div>
              </div>
              <p className="text-xs text-slate-400 font-medium text-center">Service delivery is 12% faster than the regional average.</p>
           </div>

           <div className="bg-white rounded-[3rem] p-8 border border-slate-100 shadow-sm">
              <h4 className="font-black text-slate-800 mb-6 uppercase text-[10px] tracking-widest">Popular Time Slots</h4>
              <div className="space-y-3">
                 <TimeSlot label="09:00 - 11:00" users="242" color="bg-blue-500" />
                 <TimeSlot label="11:00 - 13:00" users="481" color="bg-orange-500" />
                 <TimeSlot label="13:00 - 15:00" users="156" color="bg-emerald-500" />
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

// --- SUB COMPONENTS ---

const KPICard = ({ label, value, trend, isUp, icon: Icon, color, bg }) => (
  <motion.div whileHover={{ y: -5 }} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-50 flex items-center gap-6">
    <div className={`h-14 w-14 ${bg} ${color} rounded-2xl flex items-center justify-center shadow-inner`}>
      <Icon size={28} />
    </div>
    <div>
      <p className="text-[10px] font-black text-slate-400 uppercase mb-1">{label}</p>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-black text-slate-800 tracking-tighter">{value}</span>
        <span className={`text-[10px] font-black flex items-center ${isUp ? 'text-emerald-500' : 'text-red-500'}`}>
           {isUp ? <ArrowUpRight size={12}/> : <ArrowDownRight size={12}/>} {trend}
        </span>
      </div>
    </div>
  </motion.div>
);

const TimeSlot = ({ label, users, color }) => (
  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
    <span className="text-xs font-bold text-slate-600">{label}</span>
    <div className="flex items-center gap-2">
       <div className={`h-2 w-2 rounded-full ${color}`} />
       <span className="text-xs font-black text-slate-900">{users} Qs</span>
    </div>
  </div>
);

export default Analytics;