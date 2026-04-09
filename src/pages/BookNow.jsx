import React, { useState, useEffect } from 'react';
import { 
  Search, Hospital, Landmark, Briefcase, ShoppingBag, 
  MapPin, Clock, Loader2, Navigation, Star, ArrowLeft 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase'; 
import { collection, onSnapshot, query } from 'firebase/firestore';
import { mockData } from '../mockData'; // Fallback source

const BookNow = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  
  // 1. STATE FOR LIVE CENTERS
  const [centers, setCenters] = useState([]);
  
  // 2. USER LOCATION (Default Jodhpur, will update via GPS)
  const [userLocation, setUserLocation] = useState({ lat: 26.2389, lng: 73.0243 });

  // 3. FETCH REAL GPS
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        () => console.log("Using Jodhpur default"),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  // 4. DISTANCE CALCULATOR
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; 
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // 5. LIVE LISTENER + DISTANCE MAPPING
  useEffect(() => {
    const q = query(collection(db, "businesses"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      // Logic: Use Firestore if it has data, otherwise use Jodhpur Mock Data
      const baseData = snapshot.empty ? mockData.services : snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      const mapped = baseData.map(item => {
        let d = 999;
        let dText = "---";

        if (item.location) {
          d = calculateDistance(userLocation.lat, userLocation.lng, item.location.lat, item.location.lng);
          dText = d < 1 ? `${(d * 1000).toFixed(0)}m` : `${d.toFixed(1)}km`;
        }

        return {
          ...item,
          name: item.name || item.businessName, // Handles both naming styles
          dist: dText,
          distNum: d
        };
      });

      // Sort nearest first
      mapped.sort((a, b) => a.distNum - b.distNum);
      setCenters(mapped);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userLocation]);

  const filteredCenters = centers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) ||
    c.type?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-80px)] w-full flex flex-col bg-white overflow-hidden">
      
      {/* BRANDING & PROGRESS (Matches your Screenshot) */}
      <div className="flex flex-col items-center pt-8 pb-4">
        <div className="flex items-center gap-4 mb-8">
           <button onClick={() => navigate(-1)} className="p-2 bg-slate-50 rounded-full text-slate-400">
             <ArrowLeft size={20} />
           </button>
           <div className="flex gap-2">
             <div className="w-8 h-1.5 bg-blue-600 rounded-full"></div>
             <div className="w-8 h-1.5 bg-blue-600 rounded-full"></div>
             <div className="w-8 h-1.5 bg-slate-100 rounded-full"></div>
           </div>
        </div>
        <h2 className="text-3xl font-black text-slate-800">Select <span className="text-blue-600">Location</span></h2>
      </div>

      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full px-6 overflow-hidden">
        
        {/* SEARCH BOX */}
        <div className="relative mb-8">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" size={20} />
          <input 
            type="text" 
            placeholder="Search Jodhpur partners..."
            className="w-full pl-14 pr-6 py-5 rounded-[2rem] bg-slate-50 border-none outline-none font-bold text-slate-700"
            onChange={(e) => setSearch(e.target.value)}
            value={search}
          />
        </div>

        {/* RESULTS SCROLL */}
        <div className="flex-1 overflow-y-auto pr-2 pb-10 custom-scrollbar space-y-4">
          <AnimatePresence>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="animate-spin text-blue-600 mb-2" size={32} />
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing GPS...</p>
              </div>
            ) : (
              filteredCenters.map((center) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  key={center.id}
                  onClick={() => navigate('/book-slot', { state: { center } })}
                  className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all cursor-pointer flex justify-between items-center group"
                >
                  <div className="flex-1">
                    <h4 className="font-black text-lg text-slate-800 mb-1 group-hover:text-blue-600 transition-colors">
                      {center.name}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] font-black text-slate-400 uppercase tracking-widest">
                      <MapPin size={12} className="text-blue-500" />
                      <span>{center.dist} away</span>
                      <span className="text-slate-200">•</span>
                      <span>{center.branches?.[0] || center.area || "Jodhpur"}</span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black px-3 py-1 rounded-lg uppercase">Live</span>
                    <div className="flex items-center gap-1 text-orange-400">
                      <Star size={12} fill="currentColor" />
                      <span className="text-xs font-bold text-slate-700">{center.rating}</span>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default BookNow;