"use client";

import { useEffect, useRef } from "react";
import { useInView, useMotionValue, useSpring } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Map, Trophy, Timer } from "lucide-react";
import { DashboardMetrics } from "@/lib/types";

function AnimatedNumber({ value }: { value: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    const motionValue = useMotionValue(0);
    const springValue = useSpring(motionValue, { stiffness: 100, damping: 20 });
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    useEffect(() => {
        if (isInView) {
            motionValue.set(value);
        }
    }, [motionValue, value, isInView]);

    useEffect(() => {
        return springValue.on("change", (latest) => {
            if (ref.current) {
                ref.current.textContent = latest.toFixed(2);
            }
        });
    }, [springValue]);

    return <span ref={ref} />;
}

export function MetricsCards({ metrics }: { metrics: DashboardMetrics }) {
    const items = [
        {
            title: "Total Miles",
            value: metrics.totalMiles,
            icon: Map,
            desc: "Cumulative distance run",
        },
        {
            title: "Avg Distance",
            value: metrics.avgDistance,
            icon: Activity,
            desc: "Average per run",
        },
        {
            title: "Shortest Run",
            value: metrics.minDistance,
            icon: Timer,
            desc: "Minimum distance recorded",
        },
        {
            title: "Longest Run",
            value: metrics.maxDistance,
            icon: Trophy,
            desc: "Personal best distance",
        },
    ];

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {items.map((item, index) => (
                <Card key={index} className="overflow-hidden relative">
                    <div className="absolute right-0 top-0 opacity-5 -translate-y-1/4 translate-x-1/4">
                        <item.icon className="h-24 w-24" />
                    </div>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 z-10 relative">
                        <CardTitle className="text-sm font-medium">
                            {item.title}
                        </CardTitle>
                        <item.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent className="z-10 relative">
                        <div className="text-2xl font-bold">
                            <AnimatedNumber value={item.value} />
                        </div>
                        <p className="text-xs text-muted-foreground">{item.desc}</p>
                    </CardContent>
                </Card>
            ))}
        </div>
    );
}
