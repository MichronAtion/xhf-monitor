export type MonitorStats = {
  total: number;
  byType: Record<string, number>;
  byLevel: Record<string, number>;
  byApp: Record<string, number>;
};
