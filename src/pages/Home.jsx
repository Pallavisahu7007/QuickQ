import React from "react";
import { Link } from "react-router-dom"; 

const Home = () => {
  return (
    <div className="min-h-[calc(100vh-73px)] flex items-center justify-center bg-[var(--background)]">
      <div className="text-center px-6">
        {/* Fixed path: Removed 'public/' prefix */}
        <img 
          src="/QL.png" 
          alt="QuickQ Logo" 
          className="h-76 w-auto mx-auto mb-4" 
        />
        
        <h1 className="text-6xl font-black text-blue-600 tracking-tighter mb-4">
          Quick<span className="text-emerald-500">Q</span>
        </h1>
        
        <p className="text-xl text-slate-500 max-w-md mx-auto leading-relaxed">
          Skip the Queue. Save Your Time.
        </p>

        {/* Action Buttons */}
        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/book" className="btn btn-primary px-8 py-2 text-lg justify-center">
            Book Slot
          </Link>

          <Link to="/live" className="btn btn-outline px-8 py-2 text-lg justify-center">
            Track Queue
          </Link>
        </div>

        {/* Quick Stats/Features simulation */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-8 text-sm font-medium text-slate-400">
          <div>✓ Live Updates</div>
          <div>✓ VIP Priority</div>
          <div>✓ Instant Notifications</div>
        </div>
      </div> {/* This closes the outer container correctly now */}
    </div>
  );
};

export default Home;