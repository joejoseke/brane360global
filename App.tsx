import React, { useState, useEffect, useCallback } from 'react';
import CountrySelector from './components/CountrySelector';
import Dashboard from './components/Dashboard';
import { fetchCountryData } from './services/geminiService';
import { CountryDashboardData } from './types';
import { Menu, X } from 'lucide-react';

const App: React.FC = () => {
  // We now store an array of selected country names
  const [selectedCountries, setSelectedCountries] = useState<string[]>(['Global']);
  
  // Cache data to prevent refetching when toggling countries in compare mode
  // Key: Country Name, Value: Data
  const [dataCache, setDataCache] = useState<Record<string, CountryDashboardData>>({});
  
  const [loading, setLoading] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Helper to get the list of data objects for the current selection
  const currentDataList = selectedCountries
    .map(name => dataCache[name])
    .filter(Boolean); // Filter out undefined while loading

  const loadData = useCallback(async (forceRefresh = false) => {
    // If we have data for all selected countries and not forcing refresh, stop.
    const missingCountries = selectedCountries.filter(c => forceRefresh || !dataCache[c]);
    
    if (missingCountries.length === 0) return;

    setLoading(true);
    try {
      // Fetch all missing countries in parallel
      const results = await Promise.all(
        missingCountries.map(async (country) => {
          try {
            const data = await fetchCountryData(country);
            return data;
          } catch (e) {
            console.error(`Error fetching ${country}`, e);
            return null;
          }
        })
      );

      // Update cache with new results
      setDataCache(prev => {
        const newCache = { ...prev };
        results.forEach(result => {
          if (result) {
            newCache[result.countryName] = result;
          }
        });
        return newCache;
      });

    } catch (error) {
      console.error("Failed to load dashboard data", error);
    } finally {
      setLoading(false);
    }
  }, [selectedCountries, dataCache]);

  // Trigger load when selection changes
  useEffect(() => {
    loadData();
  }, [selectedCountries, loadData]);

  const handleCountrySelect = (country: string, isMultiSelect: boolean) => {
    if (isMultiSelect) {
      // Toggle selection
      if (selectedCountries.includes(country)) {
        // Don't allow deselecting the last one
        if (selectedCountries.length > 1) {
          setSelectedCountries(prev => prev.filter(c => c !== country));
        }
      } else {
        // Limit to 3 for comparison to prevent UI breaking
        if (selectedCountries.length < 3) {
          setSelectedCountries(prev => [...prev, country]);
        } else {
          alert("Maximum of 3 countries allowed for comparison.");
        }
      }
    } else {
      // Single select mode: Replace selection
      setSelectedCountries([country]);
      setMobileMenuOpen(false);
    }
  };

  const handleRefresh = () => {
    loadData(true);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-200 font-sans">
      {/* Mobile Menu Button */}
      <button 
        className="md:hidden absolute top-4 right-4 z-50 p-2 bg-slate-800 rounded-md text-white border border-slate-700 shadow-lg"
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      >
        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar - Desktop */}
      <div className="hidden md:flex h-full w-64 flex-shrink-0 z-20">
        <CountrySelector 
          selectedCountries={selectedCountries} 
          onSelect={handleCountrySelect} 
        />
      </div>

      {/* Sidebar - Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="w-64 h-full bg-slate-900 shadow-2xl animate-slide-in-left">
            <CountrySelector 
              selectedCountries={selectedCountries} 
              onSelect={handleCountrySelect} 
            />
          </div>
          <div 
            className="flex-1 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 relative w-full h-full">
        {/* Background Gradients for aesthetic depth */}
        <div className="absolute top-0 left-0 w-full h-96 bg-indigo-900/10 pointer-events-none blur-3xl z-0"></div>
        <div className="absolute bottom-0 right-0 w-full h-96 bg-blue-900/5 pointer-events-none blur-3xl z-0"></div>
        
        <div className="relative z-10 h-full">
          <Dashboard 
            dataList={currentDataList} 
            loading={loading} 
            onRefresh={handleRefresh}
          />
        </div>
      </div>
    </div>
  );
};

export default App;