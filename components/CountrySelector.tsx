import React, { useState } from 'react';
import { Search, Globe, ChevronRight, Check, Layers } from 'lucide-react';

interface CountrySelectorProps {
  onSelect: (country: string, isMultiSelect: boolean) => void;
  selectedCountries: string[];
}

const ALL_COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
  "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi",
  "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Democratic Republic)", "Congo (Republic)", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
  "Denmark", "Djibouti", "Dominica", "Dominican Republic",
  "East Timor", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia",
  "Fiji", "Finland", "France",
  "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary",
  "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast",
  "Jamaica", "Japan", "Jordan",
  "Kazakhstan", "Kenya", "Kiribati", "Kosovo", "Kuwait", "Kyrgyzstan",
  "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg",
  "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar",
  "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway",
  "Oman",
  "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar",
  "Romania", "Russia", "Rwanda",
  "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria",
  "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu",
  "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
  "Vanuatu", "Vatican City", "Venezuela", "Vietnam",
  "Yemen",
  "Zambia", "Zimbabwe"
];

const CountrySelector: React.FC<CountrySelectorProps> = ({ onSelect, selectedCountries }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCompareMode, setIsCompareMode] = useState(false);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const filteredCountries = ALL_COUNTRIES.filter(c => 
    c.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isGlobalSelected = selectedCountries.includes("Global");

  const handleGlobalSelect = () => {
    setIsCompareMode(false);
    onSelect("Global", false);
    setSearchTerm('');
  };

  return (
    <div className="h-full flex flex-col bg-slate-900 border-r border-slate-800 w-full md:w-64 flex-shrink-0">
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center space-x-2 text-indigo-400 mb-6">
          <Globe className="h-6 w-6" />
          <span className="text-xl font-bold tracking-tight text-white">GlobalSector</span>
        </div>
        
        {/* Special Global Button */}
        <button
          onClick={handleGlobalSelect}
          className={`w-full mb-4 p-3 rounded-xl border flex items-center justify-between transition-all duration-300 group ${
            isGlobalSelected
              ? 'bg-gradient-to-r from-indigo-600 to-blue-600 border-indigo-400 text-white shadow-lg shadow-indigo-900/20'
              : 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-750 hover:border-slate-600 hover:shadow-md'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg transition-colors ${isGlobalSelected ? 'bg-white/20' : 'bg-slate-700 group-hover:bg-slate-600'}`}>
                <Globe size={20} className={isGlobalSelected ? 'text-white' : 'text-indigo-400'} />
            </div>
            <div className="text-left">
                <div className="font-bold text-sm">Global Overview</div>
                <div className={`text-[10px] ${isGlobalSelected ? 'text-indigo-100' : 'text-slate-500'}`}>
                  Aggregate World Data
                </div>
            </div>
          </div>
          {isGlobalSelected && <div className="bg-white/20 p-1 rounded-full"><Check size={12} /></div>}
        </button>

        {/* Comparison Toggle */}
        <div className={`flex items-center justify-between bg-slate-800 rounded-lg p-1 mb-4 border border-slate-700 ${isGlobalSelected ? 'opacity-50 pointer-events-none' : ''}`}>
          <button
            onClick={() => setIsCompareMode(false)}
            className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-all ${!isCompareMode ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
          >
            Single
          </button>
          <button
             onClick={() => setIsCompareMode(true)}
             className={`flex-1 flex items-center justify-center gap-1 text-xs py-1.5 rounded-md font-medium transition-all ${isCompareMode ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
          >
            <Layers size={12} />
            Compare
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search country..."
            className="w-full bg-slate-800 text-sm text-slate-200 pl-10 pr-4 py-2.5 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-1">
        {/* Custom AI query logic */}
        {searchTerm && !filteredCountries.some(c => c.toLowerCase() === searchTerm.toLowerCase()) && (
           <button
           onClick={() => {
             onSelect(searchTerm, isCompareMode);
             setSearchTerm('');
           }}
           className="w-full text-left px-4 py-3 rounded-lg flex items-center justify-between group transition-colors hover:bg-indigo-600/20 text-indigo-300"
         >
           <span className="font-medium">Analyze "{searchTerm}"</span>
           <ChevronRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
         </button>
        )}

        {filteredCountries.map(country => {
          const isSelected = selectedCountries.includes(country);
          return (
            <button
              key={country}
              onClick={() => onSelect(country, isCompareMode)}
              className={`w-full text-left px-4 py-3 rounded-lg flex items-center justify-between group transition-all duration-200 
                ${isSelected 
                  ? 'bg-indigo-600/10 border border-indigo-500/50 text-indigo-200 shadow-md' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200 border border-transparent'
                }`}
            >
              <span className="font-medium">{country}</span>
              {isSelected && <Check size={16} className="text-indigo-400" />}
            </button>
          );
        })}
        
        {filteredCountries.length === 0 && !searchTerm && (
           <div className="text-center text-slate-500 py-10">No countries found</div>
        )}
      </div>

      <div className="p-4 border-t border-slate-800">
        {isCompareMode && (
          <div className="text-xs text-center text-slate-500 mb-2">
            Selected: <span className="text-indigo-400">{selectedCountries.length}</span>/3
          </div>
        )}
        <div className="text-xs text-slate-600 text-center">
          Powered by Google Gemini 2.5
        </div>
      </div>
    </div>
  );
};

export default CountrySelector;