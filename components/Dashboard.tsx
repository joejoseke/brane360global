import React from 'react';
import { CountryDashboardData, SectorConfig, SectorMetrics } from '../types';
import SectorCard from './SectorCard';
import { Briefcase, GraduationCap, Cpu, Activity, Calendar, ShieldCheck, Heart, Leaf, Download, RefreshCw, XCircle, Newspaper, ArrowUpRight } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  dataList: CountryDashboardData[];
  loading: boolean;
  onRefresh: () => void;
}

const SECTOR_CONFIGS: SectorConfig[] = [
  { id: 'economy', label: 'Economy', icon: Briefcase, color: '#10b981' }, // Emerald
  { id: 'education', label: 'Education', icon: GraduationCap, color: '#3b82f6' }, // Blue
  { id: 'technology', label: 'Technology', icon: Cpu, color: '#a855f7' }, // Purple
  { id: 'security', label: 'Security', icon: ShieldCheck, color: '#f97316' }, // Orange
  { id: 'health', label: 'Health', icon: Heart, color: '#f43f5e' }, // Rose
  { id: 'environment', label: 'Env', icon: Leaf, color: '#06b6d4' }, // Cyan
];

const Dashboard: React.FC<DashboardProps> = ({ dataList, loading, onRefresh }) => {
  // Loading State
  if (loading && dataList.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen p-8">
        <div className="flex flex-col items-center space-y-4">
          <div className="relative w-16 h-16">
            <div className="absolute top-0 left-0 w-full h-full border-4 border-indigo-500/30 rounded-full animate-pulse"></div>
            <div className="absolute top-0 left-0 w-full h-full border-t-4 border-indigo-500 rounded-full animate-spin"></div>
          </div>
          <p className="text-slate-400 font-medium animate-pulse">Synthesizing Global Insights...</p>
        </div>
      </div>
    );
  }

  if (dataList.length === 0) return null;

  // --- RENDER HELPERS ---

  const handleExportCSV = (data: CountryDashboardData) => {
    // Construct CSV Data (reused from previous implementation)
    const rows = [
      ['Country', `"${data.countryName}"`],
      ['Global Rank', data.globalRank],
      ['Last Updated', data.lastUpdated],
      ['Overview', `"${data.overview.replace(/"/g, '""')}"`],
      [], // Empty row for separation
      ['Sector', 'Metric Type', 'Label/Year', 'Value'], // Headers
    ];

    SECTOR_CONFIGS.forEach((config) => {
      const metrics = data.sectors[config.id];
      const sectorName = config.label;
      if (metrics) {
        rows.push([sectorName, 'Score', 'Overall', metrics.score]);
        rows.push([sectorName, 'Score', 'Global Average', metrics.globalAverageScore]);
        rows.push([sectorName, 'Highlight', 'Summary', `"${metrics.highlight.replace(/"/g, '""')}"`]);
        rows.push([sectorName, 'Insight', 'AI Outlook', `"${(metrics.aiSummary || '').replace(/"/g, '""')}"`]);
        rows.push([sectorName, 'Insight', 'Trend Analysis', `"${(metrics.trendAnalysis || '').replace(/"/g, '""')}"`]);
        metrics.keyStats.forEach(stat => {
          rows.push([sectorName, 'Key Stat', `"${stat.label.replace(/"/g, '""')}"`, `"${stat.value.replace(/"/g, '""')}"`]);
        });
        metrics.trendData.forEach(trend => {
          rows.push([sectorName, 'Trend', trend.year, trend.value]);
        });
      }
    });
    
    // Export News
    if (data.newsHeadlines && data.newsHeadlines.length > 0) {
        rows.push([]);
        rows.push(['News Headlines']);
        rows.push(['Category', 'Headline', 'Snippet']);
        data.newsHeadlines.forEach(news => {
             rows.push([news.category, `"${news.headline.replace(/"/g, '""')}"`, `"${news.snippet.replace(/"/g, '""')}"`]);
        });
    }

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${data.countryName.replace(/\s+/g, '_')}_GlobalSector_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- SINGLE VIEW (Legacy Layout) ---
  if (dataList.length === 1) {
    const data = dataList[0];
    return (
      <div className="flex-1 h-screen overflow-y-auto bg-slate-950 p-6 md:p-10 scroll-smooth">
        {/* Header Section */}
        <header className="mb-8 animate-fade-in">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-2">
                {data.countryName}
              </h1>
              <div className="flex items-center space-x-4 text-slate-400 text-sm">
                <span className="flex items-center">
                  <Activity size={16} className="mr-1.5 text-indigo-400" />
                  Global Rank: <strong className="text-white ml-1">#{data.globalRank}</strong>
                </span>
                <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                <span className="flex items-center">
                  <Calendar size={16} className="mr-1.5 text-indigo-400" />
                  Updated: {data.lastUpdated}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={onRefresh}
                className="flex items-center px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition-colors"
              >
                <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
              <button 
                onClick={() => handleExportCSV(data)}
                className="flex items-center px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition-colors"
              >
                <Download size={16} className="mr-2" />
                Export CSV
              </button>
            </div>
          </div>

          {/* Combined Summary & News Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Global Overview Card - Spans 2 cols */}
            <div className="lg:col-span-2 bg-gradient-to-r from-slate-900 to-slate-800 border border-slate-700 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden flex flex-col justify-center">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <h2 className="text-xl font-semibold text-white mb-3 relative z-10">Executive Summary</h2>
                <p className="text-slate-300 leading-relaxed text-lg relative z-10">
                  {data.overview}
                </p>
            </div>

            {/* News Feed - Spans 1 col */}
            <div className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col h-full min-h-[250px]">
               <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2 text-indigo-400">
                    <Newspaper size={18} />
                    <h3 className="font-semibold text-white text-sm tracking-wide">Sector Updates</h3>
                  </div>
                  <span className="text-[10px] text-slate-500 uppercase font-bold bg-slate-800 px-2 py-1 rounded-full">AI Curated</span>
               </div>
               
               <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-1">
                  {data.newsHeadlines && data.newsHeadlines.length > 0 ? (
                    data.newsHeadlines.map((news, i) => (
                       <div key={i} className="group relative">
                          <div className="flex justify-between items-start mb-1">
                             <span className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded border ${
                                news.category === 'Economy' ? 'text-emerald-400 border-emerald-900/50 bg-emerald-900/10' :
                                news.category === 'Technology' ? 'text-purple-400 border-purple-900/50 bg-purple-900/10' :
                                news.category === 'Education' ? 'text-blue-400 border-blue-900/50 bg-blue-900/10' :
                                'text-slate-400 border-slate-700 bg-slate-800'
                             }`}>
                                {news.category}
                             </span>
                          </div>
                          <h4 className="text-sm font-medium text-slate-200 group-hover:text-indigo-300 transition-colors mb-1 leading-snug">
                            {news.headline}
                          </h4>
                          <p className="text-xs text-slate-500 leading-snug line-clamp-2">
                            {news.snippet}
                          </p>
                       </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-slate-600 text-xs">
                       <p>No recent headlines available.</p>
                    </div>
                  )}
               </div>
            </div>
          </div>
        </header>

        {/* Grid of Sectors */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 pb-10">
          {SECTOR_CONFIGS.map((config) => (
            <div key={config.id} className="h-full">
              <SectorCard config={config} data={data.sectors[config.id]} />
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center text-slate-600 text-sm pb-4">
          <p>Data generated by AI models. Verify critical figures independently.</p>
        </div>
      </div>
    );
  }

  // --- COMPARISON VIEW ---
  return (
    <div className="flex-1 h-screen overflow-y-auto bg-slate-950 p-6">
       <div className="flex flex-col h-full">
         <header className="mb-6 flex justify-between items-center shrink-0">
            <div>
              <h1 className="text-2xl font-bold text-white mb-1">Comparative Analysis</h1>
              <p className="text-slate-400 text-sm">Comparing {dataList.length} regions side-by-side</p>
            </div>
            <button 
                onClick={onRefresh}
                className="flex items-center px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg border border-slate-700 transition-colors"
              >
                <RefreshCw size={16} className={`mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh All
            </button>
         </header>

         {/* Comparison Grid */}
         <div className="flex-1 overflow-x-auto pb-8">
            <div className="min-w-[800px] grid gap-4" style={{ gridTemplateColumns: `200px repeat(${dataList.length}, minmax(300px, 1fr))` }}>
              
              {/* Header Row */}
              <div className="pt-12 font-semibold text-slate-500 text-right pr-4 flex flex-col justify-end pb-2 border-b border-slate-800">
                Metric
              </div>
              {dataList.map((countryData, idx) => (
                <div key={idx} className="bg-slate-900/50 p-4 rounded-t-xl border-x border-t border-slate-800 flex flex-col items-center text-center relative">
                   <div className="text-xl font-bold text-white mb-1">{countryData.countryName}</div>
                   <div className="text-xs text-indigo-400 font-mono mb-2">Rank #{countryData.globalRank}</div>
                   <div className="text-xs text-slate-500">Updated: {countryData.lastUpdated}</div>
                </div>
              ))}

              {/* Overview Row */}
              <div className="p-4 text-slate-400 text-sm font-medium bg-slate-900/30 border-b border-slate-800">Executive Summary</div>
              {dataList.map((countryData, idx) => (
                <div key={`overview-${idx}`} className="p-4 text-sm text-slate-300 border-x border-slate-800 bg-slate-900/10">
                  <p className="line-clamp-4">{countryData.overview}</p>
                </div>
              ))}

              {/* Sectors Loop */}
              {SECTOR_CONFIGS.map(config => (
                <React.Fragment key={config.id}>
                  {/* Sector Label Column */}
                  <div className="sticky left-0 bg-slate-950 p-4 border-b border-slate-800 flex items-center gap-3 z-10">
                     <div className="p-2 rounded bg-slate-800 text-slate-300">
                        <config.icon size={18} style={{ color: config.color }} />
                     </div>
                     <span className="font-semibold text-slate-200">{config.label}</span>
                  </div>

                  {/* Country Data Columns for this Sector */}
                  {dataList.map((countryData, idx) => {
                    const metrics = countryData.sectors[config.id];
                    return (
                      <div key={`${config.id}-${idx}`} className="p-4 border-x border-b border-slate-800 hover:bg-slate-900/40 transition-colors group">
                        <div className="flex justify-between items-start mb-3">
                           <div>
                              <div className="text-2xl font-bold text-white">{metrics.score}</div>
                              <div className="text-[10px] text-slate-500 uppercase">Score</div>
                           </div>
                           
                           {/* Tiny Sparkline */}
                           <div className="w-20 h-10">
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={metrics.trendData}>
                                  <defs>
                                    <linearGradient id={`grad-${config.id}-${idx}`} x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor={config.color} stopOpacity={0.8}/>
                                      <stop offset="95%" stopColor={config.color} stopOpacity={0}/>
                                    </linearGradient>
                                  </defs>
                                  <Area 
                                    type="monotone" 
                                    dataKey="value" 
                                    stroke={config.color} 
                                    strokeWidth={2}
                                    fill={`url(#grad-${config.id}-${idx})`} 
                                    dot={false}
                                  />
                                </AreaChart>
                              </ResponsiveContainer>
                           </div>
                        </div>
                        
                        <div className="mb-3">
                           <p className="text-xs text-slate-300 font-medium line-clamp-2">"{metrics.highlight}"</p>
                        </div>

                        <div className="space-y-1">
                          {metrics.keyStats.slice(0, 2).map((stat, sIdx) => (
                            <div key={sIdx} className="flex justify-between text-xs border-t border-slate-800/50 pt-1">
                               <span className="text-slate-500">{stat.label}</span>
                               <span className="text-slate-300">{stat.value}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}

              {/* Bottom Border Closure */}
              <div className="h-4"></div>
              {dataList.map((_, idx) => <div key={`footer-${idx}`} className="h-4 border-t border-slate-800"></div>)}

            </div>
         </div>
       </div>
    </div>
  );
};

export default Dashboard;