import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Building2, MapPin, Clock, Stethoscope, 
  Landmark, Briefcase, Camera, ArrowRight, Loader2 
} from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import toast from 'react-hot-toast';

const BusinessSetup = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    businessName: '',
    category: '',
    address: 'Jhansi, Uttar Pradesh',
    slotsPerHour: '10',
    startTime: '09:00',
    endTime: '17:00'
  });

  const categories = [
    { id: 'Hospitals', icon: <Stethoscope />, color: 'bg-red-50 text-red-600' },
    { id: 'Banks', icon: <Landmark />, color: 'bg-blue-50 text-blue-600' },
    { id: 'Govt Offices', icon: <Building2 />, color: 'bg-orange-50 text-orange-600' },
    { id: 'Retail', icon: <Briefcase />, color: 'bg-emerald-50 text-emerald-600' }
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category) return toast.error("Please select a category");
    
    setLoading(true);
    try {
      const businessId = auth.currentUser.uid;
      await setDoc(doc(db, "businesses", businessId), {
        ...formData,
        ownerId: businessId,
        queue: [],
        currentlyServing: null,
        totalServed: 0,
        isOpen: true,
        createdAt: new Date().toISOString(),
        // Mock Coordinates for Jhansi center
        coords: { lat: 25.4484, lng: 78.5685 } 
      });

      toast.success("Business Profile Created!");
      navigate('/business-dashboard');
    } catch (err) {
      toast.error("Setup failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] w-full bg-[#FBFDFF] flex items-center justify-center p-6 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-white rounded-[3.5rem] shadow-2xl shadow-slate-200/50 p-8 md:p-12 border border-slate-50"
      >
        <div className="text-center mb-10">
          <div className="h-16 w-16 bg-blue-600 rounded-[1.5rem] flex items-center justify-center text-white mx-auto mb-6 shadow-xl shadow-blue-100">
            <Building2 size={32} />
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Business Profile</h1>
          <p className="text-sm font-bold text-slate-400 mt-2 uppercase tracking-widest">Setup your virtual counter</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* BUSINESS NAME */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Entity Name</label>
            <div className="relative">
              <Building2 className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
              <input 
                required
                type="text" 
                placeholder="e.g. City General Hospital"
                className="w-full pl-14 pr-6 py-5 bg-slate-50 rounded-[2rem] outline-none font-bold text-slate-700 border-2 border-transparent focus:border-blue-500 transition-all"
                value={formData.businessName}
                onChange={(e) => setFormData({...formData, businessName: e.target.value})}
              />
            </div>
          </div>

          {/* CATEGORY SELECTION */}
          <div className="space-y-3">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Business Category</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <div 
                  key={cat.id}
                  onClick={() => setFormData({...formData, category: cat.id})}
                  className={`cursor-pointer p-4 rounded-3xl border-2 flex flex-col items-center gap-3 transition-all ${formData.category === cat.id ? 'border-blue-600 bg-blue-50/50' : 'border-transparent bg-slate-50 hover:bg-slate-100'}`}
                >
                  <div className={`h-12 w-12 rounded-2xl flex items-center justify-center ${cat.color} shadow-sm`}>
                    {cat.icon}
                  </div>
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter text-center">{cat.id}</span>
                </div>
              ))}
            </div>
          </div>

          {/* HOURS & SLOTS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Opens At</label>
              <input 
                type="time" 
                className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold text-slate-700 border-2 border-transparent focus:border-blue-500 outline-none"
                value={formData.startTime}
                onChange={(e) => setFormData({...formData, startTime: e.target.value})}
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Closes At</label>
              <input 
                type="time" 
                className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold text-slate-700 border-2 border-transparent focus:border-blue-500 outline-none"
                value={formData.endTime}
                onChange={(e) => setFormData({...formData, endTime: e.target.value})}
              />
            </div>
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Max Capacity/Hr</label>
              <input 
                type="number" 
                placeholder="10"
                className="w-full px-6 py-4 bg-slate-50 rounded-2xl font-bold text-slate-700 border-2 border-transparent focus:border-blue-500 outline-none"
                value={formData.slotsPerHour}
                onChange={(e) => setFormData({...formData, slotsPerHour: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-slate-900 text-white h-20 rounded-[2rem] font-black text-lg flex items-center justify-center gap-3 shadow-xl shadow-slate-200 active:scale-95 transition-all mt-4 hover:bg-blue-600"
          >
            {loading ? <Loader2 className="animate-spin" /> : "LAUNCH MY DASHBOARD"} <ArrowRight size={24} />
          </button>
        </form>
      </motion.div>
    </div>
  );
};

export default BusinessSetup;