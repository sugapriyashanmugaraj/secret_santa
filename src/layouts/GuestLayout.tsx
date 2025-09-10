import React from "react";

const GuestLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-pink-200 dark:from-slate-800 dark:to-slate-900">
    {children}
  </div>
);

export default GuestLayout;
