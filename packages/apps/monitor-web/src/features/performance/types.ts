export type PerformancePageSummary = {
  url: string;
  appId: string;
  navigationLoad?: number;
  domReady?: number;
  ttfb?: number;
  lcp?: number;
  cls?: number;
  slowResourceCount: number;
  reportCount: number;
  latestEventId: string;
  latestTimestamp: number;
};

export type GetPerformanceSummaryResponse = {
  list: PerformancePageSummary[];
  total: number;
};

export type PerformanceSummaryTab = 'all' | 'load' | 'metrics' | 'stuck';
