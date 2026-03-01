import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.location.reload()}>
             {/* Logo Icon Mock */}
            <div className="w-10 h-10 bg-cp-navy rounded-full flex items-center justify-center text-cp-green">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold text-cp-navy leading-none tracking-tight">RxPrice<span className="text-cp-green">Compare</span></span>
              <span className="text-xs text-slate-500 font-medium tracking-wide">FAIR MEDICATION PRICES</span>
            </div>
          </div>
          
          <nav className="hidden md:flex space-x-8">
            <a href="#" className="text-cp-navy font-semibold hover:text-cp-blue transition-colors">Medications</a>
            <a href="#" className="text-cp-navy font-semibold hover:text-cp-blue transition-colors">Our Mission</a>
            <a href="#" className="text-cp-navy font-semibold hover:text-cp-blue transition-colors">FAQ</a>
          </nav>

          <div className="flex items-center space-x-4">
             <button className="hidden sm:block text-cp-navy font-semibold hover:text-cp-blue">Log In</button>
             <button className="bg-cp-navy text-white px-5 py-2.5 rounded-full font-semibold hover:bg-cp-blue transition-colors shadow-sm">
               Sign Up
             </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;