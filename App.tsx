import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import SearchHero from './components/SearchHero';
import ResultsTable from './components/ResultsTable';
import MedicationConfiguration from './components/MedicationConfiguration';
import { searchMedicationPrices, getMedicationOptions } from './services/geminiService';
import { SearchResponse, MedicationOptions, MedicationSelection } from './types';

function App() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // State Machine: 'SEARCH' -> 'CONFIG' -> 'RESULTS'
  const [step, setStep] = useState<'SEARCH' | 'CONFIG' | 'RESULTS'>('SEARCH');
  
  const [medOptions, setMedOptions] = useState<MedicationOptions | null>(null);
  const [results, setResults] = useState<SearchResponse | null>(null);
  const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number} | null>(null);

  // Get User Location on Mount
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("Location retrieved");
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        }, 
        (err) => {
          console.log("Geolocation permission denied or failed", err);
        }
      );
    }
  }, []);

  // Step 1: User enters name -> Fetch Options
  const handleInitialSearch = async (query: string) => {
    setLoading(true);
    setError(null);
    setMedOptions(null);
    setResults(null);

    try {
      const options = await getMedicationOptions(query);
      setMedOptions(options);
      setStep('CONFIG');
    } catch (err: any) {
      setError(err.message || "Could not identify medication. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Step 2: User selects config -> Fetch Prices
  const handleConfigSubmit = async (selection: MedicationSelection) => {
    setLoading(true);
    setError(null);
    
    // Attach location if available
    const selectionWithLoc = {
      ...selection,
      userLocation: userLocation || undefined
    };
    
    try {
      const data = await searchMedicationPrices(selectionWithLoc);
      setResults(data);
      setStep('RESULTS');
    } catch (err: any) {
      setError("We encountered an error searching for prices. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setStep('SEARCH');
    setMedOptions(null);
    setResults(null);
    setError(null);
  };

  return (
    <div className="flex flex-col min-h-screen bg-cp-gray">
      <Header />
      
      <main className="flex-grow">
        {/* Only show Hero Search if we are in SEARCH mode */}
        {step === 'SEARCH' && (
          <SearchHero onSearch={handleInitialSearch} isLoading={loading} />
        )}

        {error && (
          <div className="max-w-4xl mx-auto px-4 mt-8">
            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r shadow-sm">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Configuration Step */}
        {step === 'CONFIG' && medOptions && (
          <div className="animate-fade-in-up">
            <div className="text-center pt-10 pb-2">
               <button onClick={handleReset} className="text-sm text-cp-blue hover:underline">← Start New Search</button>
            </div>
            <MedicationConfiguration 
              options={medOptions} 
              onSubmit={handleConfigSubmit} 
              onCancel={handleReset}
              isLoading={loading}
            />
          </div>
        )}

        {/* Results Step */}
        {step === 'RESULTS' && results && (
           <div className="animate-fade-in">
              <div className="text-center pt-10 pb-2">
                 <button onClick={handleReset} className="text-sm text-cp-blue hover:underline">← Start New Search</button>
              </div>
              <ResultsTable data={results} />
           </div>
        )}

        {/* Default Landing Content only on Search Step */}
        {step === 'SEARCH' && !loading && !error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
             <div className="text-center">
                <h3 className="text-xl font-bold text-cp-navy mb-8">Featured Partners</h3>
                <div className="flex flex-wrap justify-center gap-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
                  <div className="h-12 bg-white px-6 flex items-center rounded-lg shadow-sm border border-gray-100 font-bold text-lg text-slate-700">GoodRx</div>
                  <div className="h-12 bg-white px-6 flex items-center rounded-lg shadow-sm border border-gray-100 font-bold text-lg text-slate-700">CostPlus</div>
                  <div className="h-12 bg-white px-6 flex items-center rounded-lg shadow-sm border border-gray-100 font-bold text-lg text-slate-700">Amazon</div>
                  <div className="h-12 bg-white px-6 flex items-center rounded-lg shadow-sm border border-gray-100 font-bold text-lg text-slate-700">DiRx</div>
                  <div className="h-12 bg-white px-6 flex items-center rounded-lg shadow-sm border border-gray-100 font-bold text-lg text-slate-700">Honeybee</div>
                </div>
             </div>

             <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8">
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-cp-green/10 rounded-full flex items-center justify-center text-cp-navy mb-4">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                  </div>
                  <h4 className="text-lg font-bold text-cp-navy mb-2">1. Search</h4>
                  <p className="text-slate-600 text-sm">Enter the name of your medication.</p>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-cp-green/10 rounded-full flex items-center justify-center text-cp-navy mb-4">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <h4 className="text-lg font-bold text-cp-navy mb-2">2. Configure</h4>
                  <p className="text-slate-600 text-sm">Select your dosage, form, and quantity.</p>
               </div>
               <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                  <div className="w-12 h-12 bg-cp-green/10 rounded-full flex items-center justify-center text-cp-navy mb-4">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                  </div>
                  <h4 className="text-lg font-bold text-cp-navy mb-2">3. Save</h4>
                  <p className="text-slate-600 text-sm">Compare prices instantly and save.</p>
               </div>
             </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;