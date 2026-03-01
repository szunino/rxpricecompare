import React, { useState } from 'react';

interface SearchHeroProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

const SearchHero: React.FC<SearchHeroProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query);
    }
  };

  return (
    <div className="bg-cp-navy relative overflow-hidden">
      {/* Abstract decorative circles */}
      <div className="absolute -left-20 -top-20 w-96 h-96 rounded-full border border-white/10"></div>
      <div className="absolute right-0 top-0 w-64 h-64 rounded-full bg-cp-green/5 blur-3xl"></div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center relative z-10">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
          No hidden fees. <br/> Just transparent prices.
        </h1>
        <p className="text-lg text-gray-300 mb-10 max-w-2xl mx-auto">
          Compare medication prices across GoodRx, CostPlus Drugs, Amazon Pharmacy, and more in seconds.
        </p>
        
        <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto">
          <div className="relative group">
             <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-gray-400 group-focus-within:text-cp-navy transition-colors">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter medication name (e.g. Atorvastatin, Lisinopril)"
              className="block w-full pl-12 pr-32 py-4 rounded-full border-none focus:ring-4 focus:ring-cp-green/50 text-lg shadow-xl text-cp-navy placeholder-gray-400"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="absolute right-2 top-2 bottom-2 bg-cp-green text-cp-navy hover:bg-cp-green-hover font-bold px-6 rounded-full transition-colors disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-cp-navy" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Search'
              )}
            </button>
          </div>
        </form>
        
        <div className="mt-8 flex justify-center gap-4 text-sm text-gray-400">
           <span className="flex items-center gap-1">
             <svg className="w-4 h-4 text-cp-green" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
             Real-time Search
           </span>
           <span className="flex items-center gap-1">
             <svg className="w-4 h-4 text-cp-green" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd"/></svg>
             7+ Providers
           </span>
        </div>
      </div>
    </div>
  );
};

export default SearchHero;