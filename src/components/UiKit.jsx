import React from 'react';

// Modern, rounded card container
export const Card = ({ children, className = "" }) => (
  <div className={`bg-white p-6 rounded-3xl shadow-sm border border-slate-100 ${className}`}>
    {children}
  </div>
);

// Loading skeleton using animate-pulse
export const Skeleton = ({ className = "" }) => (
  <div className={`animate-pulse bg-slate-200 rounded-lg ${className}`}></div>
);