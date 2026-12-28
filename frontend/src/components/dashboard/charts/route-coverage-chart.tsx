
"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

type RouteCoverageData = {
    stop_id: string;
    stop_name: string;
    scheduled_stop_visit_count: number;
    distinct_route_count: number;
    distinct_trip_count: number;
};

type StopCoverageResponse = {
    metadata: {
        title: string;
        description: string;
        total_ordinary_stops: number;
        charts: string[];
    };
    top_route_coverage: RouteCoverageData[];
};

type RouteCoverageChartProps = {
    showExploreLink?: boolean;
};

const SCALE_MAX = 60;
const SCALE_MARKS = [0, 10, 20, 30, 40, 50, 60];

export function RouteCoverageChart({
    showExploreLink = false,
}: RouteCoverageChartProps) {
    const [dataset, setDataset] =
        React.useState<StopCoverageResponse | null>(null);

    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        fetch("/data/stop_coverage.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load route coverage data");
                }

                return response.json();
            })
            .then((result: StopCoverageResponse) => {
                setDataset(result);
            })
            .catch(() => setError(true));
    }, []);

    if (error) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Unable to load route coverage data.
                </CardContent>
            </Card>
        );
    }

    if (!dataset) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Loading route coverage data...
                </CardContent>
            </Card>
        );
    }

    const chartData = [...dataset.top_route_coverage]
        .sort(
            (a, b) =>
                b.distinct_route_count - a.distinct_route_count
        )
        .slice(0, 10);

    return (
        <Card className="relative flex h-full flex-col border-white/5 bg-[#172A43]">
            <CardHeader>
                <CardTitle className="text-base text-[#F8FAFC]">
                    Stop Route Coverage
                </CardTitle>

                <CardDescription className="text-[#94A3B8]">
                    Stops connected to the highest number of distinct routes
                </CardDescription>
            </CardHeader>

            <CardContent className="flex-1 pb-12">
                <div className="space-y-5">
                    {chartData.map((item, index) => {
                        const percentage = Math.min(
                            (item.distinct_route_count / SCALE_MAX) * 100,
                            100
                        );

                        return (
                            <div
                                key={item.stop_id}
                                className="group min-w-0"
                            >
                                <div className="mb-2 flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="break-words text-sm font-medium leading-5 text-[#CBD5E1] transition-colors group-hover:text-white">
                                            {item.stop_name}
                                        </p>

                                        <p className="mt-0.5 text-[11px] text-[#64748B]">
                                            Stop ID: {item.stop_id}
                                        </p>
                                    </div>

                                    <div className="shrink-0 text-right">
                                        <p className="text-lg font-bold tabular-nums text-[#818CF8]">
                                            {item.distinct_route_count}
                                        </p>
                                        <p className="text-[10px] text-[#94A3B8]">
                                            routes
                                        </p>
                                    </div>
                                </div>

                                <div className="relative pt-1">
                                    <div className="relative h-2 overflow-hidden rounded-full bg-[#263A54]">
                                        <div
                                            className="h-full rounded-full bg-[#818CF8] transition-all duration-500 group-hover:bg-[#7DD3FC]"
                                            style={{
                                                width: `${percentage}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="relative mt-2 flex justify-between">
                                        {SCALE_MARKS.map((mark) => (
                                            <span
                                                key={mark}
                                                className="text-[10px] tabular-nums text-[#64748B]"
                                            >
                                                {mark}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {index === 0 && (
                                    <p className="mt-1 text-[10px] font-medium text-[#818CF8]">
                                        Highest route coverage
                                    </p>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="mt-5 border-t border-white/10 pt-3">
                    <p className="text-xs leading-5 text-[#94A3B8]">
                        Top 10 stops ranked by distinct routes, across{" "}
                        {dataset.metadata.total_ordinary_stops.toLocaleString()}{" "}
                        ordinary public transport stops.
                    </p>
                </div>
            </CardContent>

            {showExploreLink && (
                <Link
                    href="/stop-coverage"
                    aria-label="Explore Stop Route Coverage"
                    title="Explore Stop Route Coverage"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}
        </Card>
    );
}
