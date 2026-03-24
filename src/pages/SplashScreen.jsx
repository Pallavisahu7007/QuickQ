import React from "react";
import { motion } from "framer-motion";

const SplashScreen = () => {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-white overflow-hidden">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: [0.8, 1.1, 1], opacity: 1 }}
        transition={{ duration: 1, ease: "easeInOut" }}
        className="text-center"
      >
        {/* HUGE LOGO for the Splash Effect */}
        <img 
          src="/QL.png" 
          alt="QuickQ Logo" 
          className="h-32 md:h-48 w-auto mx-auto mb-6 drop-shadow-2xl" 
        />
        <h1 className="text-5xl font-black text-blue-600 tracking-tighter">
          Quick<span className="text-orange-500">Q</span>
        </h1>

        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ delay: 0.5, duration: 1.5 }}
          className="h-1 bg-blue-600 mt-4 rounded-full mx-auto max-w-[100px]"
        />
      </motion.div>
    </div>
  );
};

export default SplashScreen;