import React, { useState } from 'react';
import { Search, Hospital, Landmark, Briefcase, ShoppingBag, MapPin, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const BookNow = () => {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();

  const categories = [
    { name: 'Hospitals', icon: Hospital, color: 'text-red-500' },
    { name: 'Banks', icon: Landmark, color: 'text-blue-500' },
    { name: 'Govt Offices', icon: Briefcase, color: 'text-slate-600' },
    { name: 'Retail', icon: ShoppingBag, color: 'text-emerald-500' },
  ];

  const centers = [
    { id: 1, name: "City General Hospital", type: "Hospitals", dist: "2.4 km", wait: "15 mins" },
    { id: 2, name: "National Bank of India", type: "Banks", dist: "1.1 km", wait: "40 mins" },
    { id: 3, name: "Regional Passport Office", type: "Govt Offices", dist: "5.0 km", wait: "120 mins" },
    { id: 4, name: "Central Mall Checkout", type: "Retail", dist: "0.5 km", wait: "5 mins" },
  ];

  const filteredCenters = centers.filter(center =>
    center.name.toLowerCase().includes(search.toLowerCase()) ||
    center.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    /* h-[calc(100vh-80px)] ensures the content stays within the window height minus navbar */
    <div className="h-[calc(100vh-80px)] w-full flex flex-col bg-[#F8FAFC] overflow-hidden">
      
      {/* 1. BIG LOGO BRANDING - Centered and perfectly aligned */}
      <div className="flex flex-col items-center pt-6 pb-4">
        <img src="/QL.png" alt="QuickQ" className="h-16 md:h-20 w-auto object-contain drop-shadow-md mb-2" />
        <h1 className="text-xl font-black text-blue-600 tracking-tighter">
          Quick<span className="text-orange-500">Q</span>
        </h1>
      </div>

      <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-6 overflow-hidden">
        {/* 2. SEARCH HEADER */}
        <div className="mb-6 text-center">
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search hospitals, banks, or fields..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm text-md transition-all"
              onChange={(e) => setSearch(e.target.value)}
              value={search}
            />
          </div>
        </div>

        {/* 3. CATEGORY GRID - Compact for no-scroll */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {categories.map((cat) => (
            <button 
              key={cat.name} 
              onClick={() => setSearch(cat.name)}
              className="bg-white p-3 rounded-2xl border border-slate-100 shadow-sm hover:border-blue-300 transition-all text-center group"
            >
              <cat.icon className={`mx-auto mb-1 ${cat.color} group-hover:scale-110 transition-transform`} size={24} />
              <p className="text-[10px] md:text-xs font-bold text-slate-700">{cat.name}</p>
            </button>
          ))}
        </div>
        
        {/* 4. SEARCH RESULTS - ONLY THIS AREA SCROLLS */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-3 pb-6 custom-scrollbar">
          <h3 className="font-bold text-slate-400 uppercase text-[10px] tracking-widest px-2">
            {search ? `Results for "${search}"` : "Centers Near You"}
          </h3>
          
          {filteredCenters.length > 0 ? (
            filteredCenters.map((center) => (
              <motion.div 
                layout
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                key={center.id}
                className="bg-white p-4 rounded-3xl border border-slate-50 shadow-sm flex justify-between items-center gap-4 hover:shadow-md transition-all"
              >
                <div className="flex-1">
                  <h4 className="font-bold text-md text-slate-800">{center.name}</h4>
                  <div className="flex gap-3 mt-1 text-[11px] font-semibold">
                    <span className="flex items-center gap-1 text-slate-400"><MapPin size={12}/> {center.dist}</span>
                    <span className="flex items-center gap-1 text-emerald-500"><Clock size={12}/> {center.wait} wait</span>
                  </div>
                </div>
                <button 
                  onClick={() => navigate('/book-slot')} // FIXED: Navigates to Book Slot page
                  className="bg-blue-600 text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-100"
                >
                  Book Slot
                </button>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-10 text-slate-400 text-sm">No results found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookNow;