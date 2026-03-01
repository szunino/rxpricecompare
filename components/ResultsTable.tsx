import React, { useMemo, useState } from 'react';
import { SearchResponse, SortOption, PriceResult } from '../types';

interface ResultsTableProps {
  data: SearchResponse;
}

const ResultsTable: React.FC<ResultsTableProps> = ({ data }) => {
  const [sortOption, setSortOption] = useState<SortOption>(SortOption.PRICE_ASC);

  const sortedResults = useMemo(() => {
    // Separate items with valid prices from those that need checking
    const priced = data.results.filter(r => r.price !== null && r.price > 0);
    const unpriced = data.results.filter(r => r.price === null || r.price === 0);

    const sortedPriced = [...priced].sort((a, b) => {
      const priceA = (a.total ?? a.price ?? 0);
      const priceB = (b.total ?? b.price ?? 0);

      switch (sortOption) {
        case SortOption.PRICE_ASC:
          return priceA - priceB;
        case SortOption.PRICE_DESC:
          return priceB - priceA;
        case SortOption.PROVIDER_ASC:
          return a.provider.localeCompare(b.provider);
        default:
          return 0;
      }
    });

    // Always put priced items first, then unpriced items
    return [...sortedPriced, ...unpriced];
  }, [data.results, sortOption]);

  const bestPrice = useMemo(() => {
    const valid = data.results.filter(r => r.price !== null && r.price > 0) as {total: number | null, price: number}[];
    if (valid.length === 0) return null;
    return Math.min(...valid.map(r => r.total ?? r.price));
  }, [data.results]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-cp-navy mb-2">{data.medication}</h2>
            <p className="text-slate-600 max-w-2xl">{data.description}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-slate-500">Sort by:</span>
            <select 
              value={sortOption}
              onChange={(e) => setSortOption(e.target.value as SortOption)}
              className="border-gray-300 rounded-md shadow-sm focus:border-cp-blue focus:ring focus:ring-cp-blue/20 py-2 pl-3 pr-10 text-sm"
            >
              {Object.values(SortOption).map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-cp-navy">Pharmacy</th>
                <th className="px-6 py-4 font-semibold text-cp-navy">Details</th>
                <th className="px-6 py-4 font-semibold text-cp-navy text-right">Medication Price</th>
                <th className="px-6 py-4 font-semibold text-cp-navy text-right">Est. Shipping</th>
                <th className="px-6 py-4 font-semibold text-cp-navy text-right">Total</th>
                <th className="px-6 py-4 font-semibold text-cp-navy text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedResults.map((result, idx) => {
                const currentTotal = result.total ?? result.price;
                const isBestPrice = currentTotal !== null && currentTotal === bestPrice;
                const hasPrice = result.price !== null && result.price > 0;

                return (
                  <tr key={idx} className={`hover:bg-slate-50 transition-colors ${!hasPrice ? 'bg-gray-50/30' : ''}`}>
                    <td className="px-6 py-5 align-middle">
                      <div className="flex items-center gap-3">
                         {/* Placeholder logos - using text for now */}
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold uppercase ${hasPrice ? 'bg-slate-100 text-cp-navy' : 'bg-gray-100 text-gray-400'}`}>
                           {result.provider.substring(0, 2)}
                         </div>
                         <span className={`font-semibold ${hasPrice ? 'text-cp-navy' : 'text-slate-500'}`}>{result.provider}</span>
                         {isBestPrice && (
                           <span className="bg-cp-green text-cp-navy text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide">
                             Best Price
                           </span>
                         )}
                      </div>
                    </td>
                    <td className="px-6 py-5 text-slate-600 align-middle">
                      {result.details || (hasPrice ? '-' : 'Live check required')}
                    </td>
                    <td className="px-6 py-5 text-right font-medium text-slate-700 align-middle">
                      {result.price ? `$${result.price.toFixed(2)}` : <span className="text-gray-400">-</span>}
                    </td>
                    <td className="px-6 py-5 text-right text-slate-500 align-middle">
                      {result.shipping ? `$${result.shipping.toFixed(2)}` : (hasPrice ? 'Free/Incl.' : '-')}
                    </td>
                    <td className="px-6 py-5 text-right align-middle">
                       {result.total ? (
                         <span className="text-lg font-bold text-cp-navy">
                           ${result.total.toFixed(2)}
                         </span>
                       ) : (
                         <span className="text-slate-400 italic text-xs">Verify on site</span>
                       )}
                    </td>
                    <td className="px-6 py-5 text-center align-middle">
                      <a 
                        href={result.url || '#'} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className={`inline-block px-4 py-2 rounded-lg font-semibold transition-colors text-xs whitespace-nowrap ${
                          hasPrice 
                            ? 'bg-cp-blue text-white hover:bg-cp-navy' 
                            : 'bg-white border border-cp-blue text-cp-blue hover:bg-cp-blue/5'
                        }`}
                      >
                        {hasPrice ? 'See Deal' : 'Check Price'}
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
       <div className="mt-6 text-xs text-gray-500 max-w-4xl mx-auto space-y-2">
         <p>
           * <strong>GoodRx Disclaimer:</strong> GoodRx prices are coupons that must be used at a participating local pharmacy. Prices vary by location (zip code). The price shown is an estimate of the lowest available coupon in major metropolitan areas.
         </p>
         <p>
           * <strong>General Disclaimer:</strong> Prices and availability are subject to change without notice. Shipping costs may vary based on location. This tool provides estimates based on public data and AI search results. Always verify the final price on the pharmacy website.
         </p>
      </div>
    </div>
  );
};

export default ResultsTable;