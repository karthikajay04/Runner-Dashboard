import { useMemo, useState } from "react";
import { RunnerData } from "@/lib/validators";
import { DashboardMetrics, ChartDataPoint, LeaderboardItem } from "@/lib/types";

export function useRunnerData(allData: RunnerData[]) {
    const [selectedPerson, setSelectedPerson] = useState<string>("All Runners");

    // Get unique runners
    const runners = useMemo(() => {
        const names = new Set(allData.map((d) => d.person));
        return Array.from(names).sort();
    }, [allData]);

    // Filter data
    const filteredData = useMemo(() => {
        if (selectedPerson === "All Runners") return allData;
        return allData.filter((d) => d.person === selectedPerson);
    }, [allData, selectedPerson]);

    // Calculate Metrics
    const metrics: DashboardMetrics = useMemo(() => {
        if (filteredData.length === 0) {
            return { totalMiles: 0, avgDistance: 0, minDistance: 0, maxDistance: 0, runnerCount: 0 };
        }

        const totalMiles = filteredData.reduce((sum, d) => sum + d.miles, 0);
        const avgDistance = totalMiles / filteredData.length;
        const minDistance = Math.min(...filteredData.map((d) => d.miles));
        const maxDistance = Math.max(...filteredData.map((d) => d.miles));

        return {
            totalMiles: Number(totalMiles.toFixed(2)),
            avgDistance: Number(avgDistance.toFixed(2)),
            minDistance: Number(minDistance.toFixed(2)),
            maxDistance: Number(maxDistance.toFixed(2)),
            runnerCount: runners.length,
        };
    }, [filteredData, runners]);

    // Chart A: Timeline Data
    const timelineData = useMemo(() => {
        // 1. Get all unique dates and sort them
        const dates = Array.from(new Set(allData.map((d) => d.date))).sort();

        return dates.map((date) => {
            const entry: ChartDataPoint = { date };

            if (selectedPerson === "All Runners") {
                // For All Runners, we want to show lines for EACH runner (or maybe cumulative total? Request says: "Multi-colored lines comparing them")
                runners.forEach((runner) => {
                    // Find runs for this person on this date
                    const run = allData.find((d) => d.date === date && d.person === runner);
                    // We'll graph daily miles. (Or cumulative? Request says "Cumulative progress" - wait.
                    // Request: "Chart A (Line/Area): Cumulative progress over time."

                    // Cumulative requires stateful iteration.
                    entry[runner] = run ? run.miles : 0;
                });
            } else {
                const run = allData.find((d) => d.date === date && d.person === selectedPerson);
                entry[selectedPerson] = run ? run.miles : 0;
            }
            return entry;
        });
    }, [allData, runners, selectedPerson]);

    // Process Cumulative Data properly
    const cumulativeTimelineData = useMemo(() => {
        // We need to calculate cumulative sums for each runner up to each date
        const sortedDates = Array.from(new Set(allData.map(d => d.date))).sort();
        const runnerCumulative: Record<string, number> = {};
        runners.forEach(r => runnerCumulative[r] = 0);

        return sortedDates.map(date => {
            const entry: ChartDataPoint = { date };

            // Update cumulative totals
            runners.forEach(runner => {
                const run = allData.find(d => d.date === date && d.person === runner);
                if (run) {
                    runnerCumulative[runner] += run.miles;
                }
                // Only add to entry if we are showing all or this specific person
                if (selectedPerson === "All Runners" || selectedPerson === runner) {
                    entry[runner] = Number(runnerCumulative[runner].toFixed(2));
                }
            });
            return entry;
        });

    }, [allData, runners, selectedPerson]);

    // Chart B: Leaderboard
    const leaderboardData: LeaderboardItem[] = useMemo(() => {
        const totals: Record<string, number> = {};

        allData.forEach((d) => {
            if (!totals[d.person]) totals[d.person] = 0;
            totals[d.person] += d.miles;
        });

        return Object.entries(totals)
            .map(([person, totalMiles]) => ({
                person,
                totalMiles: Number(totalMiles.toFixed(2)),
            }))
            .sort((a, b) => b.totalMiles - a.totalMiles); // Descending
    }, [allData]);

    return {
        runners,
        selectedPerson,
        setSelectedPerson,
        metrics,
        timelineData: cumulativeTimelineData,
        leaderboardData,
    };
}
