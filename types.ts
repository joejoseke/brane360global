import React from 'react';

export interface MetricTrend {
  year: string;
  value: number;
}

export interface SectorMetrics {
  score: number; // 0-100
  globalAverageScore: number; // 0-100 for comparison
  highlight: string;
  aiSummary: string; // New field for nuanced insights
  trendAnalysis: string; // New field for trend explanation
  trendData: MetricTrend[];
  keyStats: { label: string; value: string }[];
}

export interface NewsItem {
  headline: string;
  category: string;
  snippet: string;
}

export interface CountryDashboardData {
  countryName: string;
  globalRank: number;
  overview: string;
  lastUpdated: string;
  newsHeadlines: NewsItem[]; // New field for AI-generated news
  sectors: {
    economy: SectorMetrics;
    education: SectorMetrics;
    technology: SectorMetrics;
    security: SectorMetrics;
    health: SectorMetrics;
    environment: SectorMetrics;
  };
}

export interface SectorConfig {
  id: keyof CountryDashboardData['sectors'];
  label: string;
  icon: React.ComponentType<any>;
  color: string;
}