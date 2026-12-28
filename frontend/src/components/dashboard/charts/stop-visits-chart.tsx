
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

type StopVisitData = {
    stop_id: string;
    stop_name: string;
    scheduled_stop_visit_count: number;
    distinct_route_count: number;
};

type StopCoverageResponse = {
    metadata: {
        title: string;
        description: string;
        total_ordinary_stops: number;
        charts: string[];
    };
    top_scheduled_visits: StopVisitData[];
};

type StopVisitsChartProps = {
    showExploreLink?: boolean;
};

const TILE_STYLES = [
    "border-sky-400/20 bg-sky-400/[0.07]",
    "border-indigo-400/20 bg-indigo-400/[0.07]",
    "border-cyan-400/20 bg-cyan-400/[0.07]",
    "border-violet-400/20 bg-violet-400/[0.07]",
    "border-blue-400/20 bg-blue-400/[0.07]",
];

export function StopVisitsChart({
    showExploreLink = false,
}: StopVisitsChartProps) {
    const [dataset, setDataset] =
        React.useState<StopCoverageResponse | null>(null);

    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        fetch("/data/stop_coverage.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load stop coverage data");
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
                    Unable to load stop visits data.
                </CardContent>
            </Card>
        );
    }

    if (!dataset) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Loading stop visits data...
                </CardContent>
            </Card>
        );
    }

    const chartData = [...dataset.top_scheduled_visits]
        .sort(
            (a, b) =>
                b.scheduled_stop_visit_count -
                a.scheduled_stop_visit_count
        )
        .slice(0, 10);

    const totalVisits = chartData.reduce(
        (sum, item) => sum + item.scheduled_stop_visit_count,
        0
    );

    return (
        <Card className="relative flex h-full flex-col border-white/5 bg-[#172A43]">
            <CardHeader>
                <CardTitle className="text-base text-[#F8FAFC]">
                    Top Stops by Scheduled Visits
                </CardTitle>

                <CardDescription className="text-[#94A3B8]">
                    The ten busiest stops ranked by scheduled trip activity
                </CardDescription>
            </CardHeader>

            <CardContent className="flex-1 pb-12">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {chartData.map((item, index) => {
                        const share =
                            totalVisits > 0
                                ? (item.scheduled_stop_visit_count /
                                      totalVisits) *
                                  100
                                : 0;

                        return (
                            <div
                                key={item.stop_id}
                                className={`min-w-0 rounded-xl border p-4 transition-colors hover:border-sky-300/40 ${
                                    TILE_STYLES[index % TILE_STYLES.length]
                                }`}
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                                            Rank {index + 1}
                                        </p>

                                        <h3 className="mt-1 break-words text-sm font-semibold leading-5 text-[#F8FAFC]">
                                            {item.stop_name}
                                        </h3>

                                        <p className="mt-1 text-xs text-[#94A3B8]">
                                            Stop ID: {item.stop_id}
                                        </p>
                                    </div>

                                    <div className="shrink-0 text-right">
                                        <p className="text-sm font-bold tabular-nums text-[#7DD3FC]">
                                            {share.toFixed(1)}%
                                        </p>
                                        <p className="text-[10px] text-[#94A3B8]">
                                            Of top 10 visits
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4">
                                    <p className="text-2xl font-bold tabular-nums text-[#7DD3FC]">
                                        {item.scheduled_stop_visit_count.toLocaleString()}
                                    </p>

                                    <p className="mt-0.5 text-xs text-[#94A3B8]">
                                        Scheduled visits
                                    </p>
                                </div>

                                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                                    <div>
                                        <p className="text-sm font-semibold text-[#F8FAFC]">
                                            {item.distinct_route_count}
                                        </p>
                                        <p className="text-[11px] text-[#94A3B8]">
                                            Distinct routes
                                        </p>
                                    </div>

                                    <p className="text-xs text-[#64748B]">
                                        Stop coverage
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#94A3B8]">
                        Full stop names include platform details where provided
                        by the GTFS dataset.
                    </p>

                    <p className="text-xs text-[#64748B]">
                        Top 10 of{" "}
                        {dataset.metadata.total_ordinary_stops.toLocaleString()}{" "}
                        stops
                    </p>
                </div>
            </CardContent>

            {showExploreLink && (
                <Link
                    href="/scheduled-visits"
                    aria-label="Explore Scheduled Stop Visits"
                    title="Explore Scheduled Stop Visits"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}
        </Card>
    );
}

