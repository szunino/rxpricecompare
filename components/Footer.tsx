import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-cp-navy text-white py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
             <span className="text-xl font-bold text-white tracking-tight">RxPrice<span className="text-cp-green">Compare</span></span>
             <p className="mt-4 text-sm text-gray-300">
               Transparency in healthcare. We help you find the lowest prices for your medications across trusted providers.
             </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4 text-cp-green">Company</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white">About Us</a></li>
              <li><a href="#" className="hover:text-white">Leadership</a></li>
              <li><a href="#" className="hover:text-white">Careers</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold mb-4 text-cp-green">Resources</h3>
             <ul className="space-y-2 text-sm text-gray-300">
              <li><a href="#" className="hover:text-white">Help Center</a></li>
              <li><a href="#" className="hover:text-white">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white">Terms of Service</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4 text-cp-green">Disclaimer</h3>
            <p className="text-xs text-gray-400">
              This site is a demo using AI to search public pricing. Prices are estimates and subject to change. Always verify with the pharmacy directly.
            </p>
          </div>
        </div>
        <div className="border-t border-gray-700 mt-12 pt-8 text-center text-xs text-gray-400">
          &copy; {new Date().getFullYear()} RxPriceCompare Demo. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;