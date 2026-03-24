import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, LogOut, User, LayoutDashboard, Ticket } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { auth } from '../firebase';
import toast from 'react-hot-toast';

const Navbar = () => {
  // 1. loading is the key here to prevent "flicker" or broken links
  const { user, userData, loading } = useAuth();
  const navigate = useNavigate();

  // 2. Safe Role Detection
  const isBusiness = userData?.role === 'business';
  const isUser = userData?.role === 'user';

  const handleLogout = async () => {
    try {
      await auth.signOut();
      sessionStorage.clear(); 
      toast.success("Logged out safely");
      navigate('/select-role');
    } catch (error) { 
      toast.error("Logout failed"); 
    }
  };

  return (
    <nav className="h-[80px] bg-white/90 backdrop-blur-md shadow-sm px-4 md:px-8 flex justify-between items-center sticky top-0 z-[100] border-b border-slate-100">
      
      {/* BRAND - Stays same for both */}
      <Link to="/" className="flex items-center gap-3 group">
        <img src="/QL.png" alt="Logo" className="h-10 md:h-12 w-auto group-hover:rotate-12 transition-transform" />
        <span className="text-xl md:text-2xl font-black text-blue-600 tracking-tighter uppercase">
          Quick<span className="text-orange-500">Q</span>
          {isBusiness && (
            <span className="ml-2 text-[8px] bg-emerald-500 text-white px-2 py-0.5 rounded-full align-middle tracking-widest">
              PARTNER
            </span>
          )}
        </span>
      </Link>

      <div className="flex items-center gap-4 md:gap-8">
        {/* If Auth is loading, we show a tiny loader instead of broken links */}
        {loading ? (
          <div className="animate-pulse h-8 w-32 bg-slate-100 rounded-xl" />
        ) : user ? (
          <>
            {/* 3. VISITOR SECTION */}
            {isUser && (
              <>
                <Link to="/live" className="hidden md:flex items-center gap-2 text-[10px] font-black text-slate-400 hover:text-blue-600 uppercase tracking-[0.2em]">
                  <Ticket size={14} /> My Queue
                </Link>
                <Link to="/book-slot" className="hidden sm:block bg-blue-600 text-white px-6 py-2.5 rounded-2xl font-black hover:bg-blue-700 transition-all active:scale-95 shadow-lg shadow-blue-100 text-sm">
                  Book Now
                </Link>
              </>
            )}

            {/* 4. PARTNER SECTION */}
            {isBusiness && (
              <Link to="/business-dashboard" className="hidden md:flex items-center gap-2 text-[10px] font-black text-emerald-500 hover:text-emerald-700 uppercase tracking-[0.2em]">
                <LayoutDashboard size={14} /> Partner Dashboard
              </Link>
            )}

            {/* SHARED TOOLS */}
            <div className="flex items-center gap-3 md:gap-5 border-l border-slate-100 pl-4 md:pl-8">
              <Link to="/notifications" className="relative p-2 hover:bg-slate-50 rounded-xl group transition-all">
                <Bell className="text-slate-400 group-hover:text-blue-600 transition-colors" size={22} />
                <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
              </Link>

              {/* Dynamic Profile Redirect */}
              <Link 
                to={isBusiness ? "/business-dashboard" : "/dashboard"} 
                className={`h-11 w-11 rounded-2xl overflow-hidden border-2 transition-all flex flex-shrink-0 ${
                  isBusiness ? 'border-emerald-100 hover:border-emerald-500' : 'border-blue-100 hover:border-blue-500'
                }`}
              >
                {user.photoURL ? (
                  <img src={user.photoURL} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <div className="m-auto bg-slate-50 w-full h-full flex items-center justify-center">
                    <User size={20} className="text-slate-300" />
                  </div>
                )}
              </Link>
              
              <button 
                onClick={handleLogout} 
                className="p-2 text-slate-300 hover:text-red-500 transition-all hover:bg-red-50 rounded-xl"
              >
                <LogOut size={20} />
              </button>
            </div>
          </>
        ) : (
          /* LOGGED OUT */
          <Link to="/select-role" className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black hover:bg-black transition-all text-sm uppercase tracking-widest">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;