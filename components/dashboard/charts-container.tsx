"use client";

import { useMemo } from "react";
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    AreaChart,
    Area,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { ChartDataPoint, LeaderboardItem } from "@/lib/types";

// Vibrant color palette for lines
const COLORS = [
    "#2563eb", // blue-600
    "#dc2626", // red-600
    "#16a34a", // green-600
    "#9333ea", // purple-600
    "#ea580c", // orange-600
    "#db2777", // pink-600
    "#0891b2", // cyan-600
    "#ca8a04", // yellow-600
];

interface ChartsContainerProps {
    timelineData: ChartDataPoint[];
    leaderboardData: LeaderboardItem[];
    runners: string[];
    selectedPerson: string;
}

export function ChartsContainer({
    timelineData,
    leaderboardData,
    runners,
    selectedPerson,
}: ChartsContainerProps) {

    // Prepare lines for the timeline chart
    const activeRunners = useMemo(() => {
        if (selectedPerson === "All Runners") return runners;
        return [selectedPerson];
    }, [selectedPerson, runners]);

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
            {/* Chart A: Timeline (Main Chart - takes up more space on large screens) */}
            <Card className="col-span-4">
                <CardHeader>
                    <CardTitle>Cumulative Progress</CardTitle>
                    <CardDescription>
                        Distance covered over time {selectedPerson !== "All Runners" ? `for ${selectedPerson}` : "(All Runners)"}
                    </CardDescription>
                </CardHeader>
                <CardContent className="pl-2">
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={timelineData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                                <XAxis
                                    dataKey="date"
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    minTickGap={30}
                                />
                                <YAxis
                                    stroke="#888888"
                                    fontSize={12}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(value) => `${value} mi`}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: "8px", border: "1px solid hsl(var(--border))", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                                />
                                <Legend />
                                {activeRunners.map((runner, index) => (
                                    <Line
                                        key={runner}
                                        type="monotone"
                                        dataKey={runner}
                                        stroke={COLORS[index % COLORS.length]}
                                        strokeWidth={2}
                                        dot={false}
                                        activeDot={{ r: 6 }}
                                        animationDuration={1500}
                                    />
                                ))}
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>

            {/* Chart B: Leaderboard */}
            <Card className="col-span-3">
                <CardHeader>
                    <CardTitle>Leaderboard</CardTitle>
                    <CardDescription>Total distance per runner</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-[350px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={leaderboardData} layout="vertical" margin={{ left: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
                                <XAxis type="number" hide />
                                <YAxis
                                    dataKey="person"
                                    type="category"
                                    width={100}
                                    tickLine={false}
                                    axisLine={false}
                                    fontSize={12}
                                    stroke="#888888"
                                />
                                <Tooltip
                                    cursor={{ fill: "transparent" }}
                                    contentStyle={{ borderRadius: "8px", border: "1px solid hsl(var(--border))" }}
                                />
                                <Bar
                                    dataKey="totalMiles"
                                    fill="currentColor"
                                    radius={[0, 4, 4, 0]}
                                    className="fill-primary"
                                    barSize={32}
                                    animationDuration={1500}
                                >
                                    {
                                        // Label list or similar could go here
                                    }
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
