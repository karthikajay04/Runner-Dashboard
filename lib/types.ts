import { RunnerData } from "./validators";

export interface DashboardMetrics {
    totalMiles: number;
    avgDistance: number;
    minDistance: number;
    maxDistance: number;
    runnerCount: number;
}

export type FilterType = "All Runners" | string;

export interface ChartDataPoint {
    date: string;
    [key: string]: number | string; // Dynamic keys for runners
}

export interface LeaderboardItem {
    person: string;
    totalMiles: number;
}
