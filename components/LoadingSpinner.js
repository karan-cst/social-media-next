import React from 'react';

const LoadingSpinner = ({ fullPage = false }) => {
  const spinner = (
    <div className="flex flex-col items-center justify-center space-y-2">
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-violet-500 border-r-indigo-500 rounded-full animate-spin"></div>
      </div>
      <p className="text-slate-400 text-xs tracking-wider uppercase animate-pulse">Loading...</p>
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-slate-950">
        {spinner}
      </div>
    );
  }

  return <div className="py-8 flex justify-center">{spinner}</div>;
};

export default LoadingSpinner;
