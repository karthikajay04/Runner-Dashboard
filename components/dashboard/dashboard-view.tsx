"use client";

import { RunnerData } from "@/lib/validators";
import { useRunnerData } from "@/hooks/use-runner-data";
import { MetricsCards } from "./metrics-cards";
import { ChartsContainer } from "./charts-container";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

interface DashboardViewProps {
    data: RunnerData[];
    onBack: () => void;
}

export function DashboardView({ data, onBack }: DashboardViewProps) {
    const {
        runners,
        selectedPerson,
        setSelectedPerson,
        metrics,
        timelineData,
        leaderboardData,
    } = useRunnerData(data);

    return (
        <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
        >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={onBack} className="mr-2">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                        <p className="text-muted-foreground">
                            Overview of running performance
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">Filter by:</span>
                    <Select value={selectedPerson} onValueChange={setSelectedPerson}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Select Runner" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All Runners">All Runners</SelectItem>
                            {runners.map((runner) => (
                                <SelectItem key={runner} value={runner}>
                                    {runner}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <MetricsCards metrics={metrics} />

            <ChartsContainer
                timelineData={timelineData}
                leaderboardData={leaderboardData}
                runners={runners}
                selectedPerson={selectedPerson}
            />
        </motion.div>
    );
}
