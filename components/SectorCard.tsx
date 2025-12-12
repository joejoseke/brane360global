import React from 'react';
import { SectorMetrics, SectorConfig } from '../types';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, Sparkles, History } from 'lucide-react';

interface SectorCardProps {
  config: SectorConfig;
  data: SectorMetrics;
}

const SectorCard: React.FC<SectorCardProps> = ({ config, data }) => {
  const Icon = config.icon;
  
  // Determine trend direction from first and last data point
  const firstVal = data.trendData[0]?.value || 0;
  const lastVal = data.trendData[data.trendData.length - 1]?.value || 0;
  const trend = lastVal > firstVal ? 'up' : lastVal < firstVal ? 'down' : 'neutral';

  // Calculate Y-Axis Domain
  // We include the global average score to ensure the reference line is always visible
  const trendValues = data.trendData.map(d => d.value);
  const allValues = [...trendValues, data.globalAverageScore];
  const minVal = Math.min(...allValues);
  const maxVal = Math.max(...allValues);
  
  // Add dynamic padding (approx 10% of range), preventing negative values
  const padding = (maxVal - minVal) * 0.15 || 5;
  const yDomainMin = Math.max(0, Math.floor(minVal - padding));
  const yDomainMax = Math.ceil(maxVal + padding);

  // Map sector IDs to Tailwind color classes
  const colorStyles: Record<string, string> = {
    economy: 'bg-emerald-500 text-emerald-400',
    education: 'bg-blue-500 text-blue-400',
    technology: 'bg-purple-500 text-purple-400',
    security: 'bg-orange-500 text-orange-400',
    health: 'bg-rose-500 text-rose-400',
    environment: 'bg-cyan-500 text-cyan-400',
  };

  const badgeClass = colorStyles[config.id] || 'bg-slate-500 text-slate-400';

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-lg hover:border-slate-600 transition-colors duration-300 flex flex-col h-full">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <div className={`p-3 rounded-lg bg-opacity-20 ${badgeClass}`}>
            <Icon size={24} />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-100">{config.label}</h3>
            <span className="text-xs text-slate-400 uppercase tracking-wider font-medium">Sector Score</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-white">{data.score}</div>
          <div className="flex items-center justify-end text-xs space-x-1">
             {trend === 'up' && <TrendingUp size={14} className="text-emerald-400" />}
             {trend === 'down' && <TrendingDown size={14} className="text-red-400" />}
             {trend === 'neutral' && <Minus size={14} className="text-slate-400" />}
             <span className={trend === 'up' ? 'text-emerald-400' : trend === 'down' ? 'text-red-400' : 'text-slate-400'}>
               vs 5y ago
             </span>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-slate-300 italic leading-relaxed opacity-90">"{data.highlight}"</p>
      </div>

      {/* Key Stats Grid */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {data.keyStats.map((stat, idx) => (
          <div key={idx} className="bg-slate-900/50 p-2 rounded-lg border border-slate-700/50">
            <div className="text-[10px] text-slate-500 uppercase font-bold truncate">{stat.label}</div>
            <div className="text-sm font-medium text-slate-200 truncate" title={stat.value}>{stat.value}</div>
          </div>
        ))}
      </div>

      {/* AI Outlook Section */}
      <div className="mb-3 bg-indigo-950/30 border border-indigo-500/20 rounded-lg p-3">
        <div className="flex items-center gap-2 mb-1.5 text-indigo-300">
          <Sparkles size={12} />
          <span className="text-[10px] uppercase font-bold tracking-wider">AI Strategic Outlook</span>
        </div>
        <p className="text-xs text-slate-400 leading-snug font-medium">
          {data.aiSummary || "Analytic insight unavailable."}
        </p>
      </div>
      
      {/* Trend Analysis Section */}
      <div className="mb-2 px-1">
        <div className="flex items-center gap-1.5 text-slate-500 mb-1">
          <History size={10} />
          <span className="text-[10px] uppercase font-bold tracking-wider">Trend Drivers</span>
        </div>
        <p className="text-[11px] text-slate-400 italic leading-snug">
          {data.trendAnalysis || "Trend data insufficient for analysis."}
        </p>
      </div>

      {/* Enhanced Chart */}
      <div className="h-28 w-full mt-auto">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.trendData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id={`color-${config.id}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={config.color} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={config.color} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
            <XAxis 
              dataKey="year" 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              dy={10}
            />
            <YAxis 
              hide={false} 
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 10 }}
              domain={[yDomainMin, yDomainMax]} 
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9', fontSize: '12px' }}
              itemStyle={{ color: config.color }}
              labelStyle={{ color: '#94a3b8', marginBottom: '0.25rem' }}
              formatter={(value: number) => [value, 'Index']}
            />
            {/* Trend Area */}
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke={config.color} 
              strokeWidth={2}
              fillOpacity={1} 
              fill={`url(#color-${config.id})`} 
              activeDot={{ r: 6, strokeWidth: 0 }}
              dot={{ r: 3, fill: '#1e293b', stroke: config.color, strokeWidth: 2 }}
            />
             <ReferenceLine 
                y={data.globalAverageScore} 
                stroke="#64748b" 
                strokeDasharray="3 3" 
                label={{ 
                  value: 'Global Avg', 
                  position: 'insideBottomRight', 
                  fill: '#64748b', 
                  fontSize: 10 
                }} 
              />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SectorCard;