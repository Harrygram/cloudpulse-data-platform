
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

type RouteComparisonData = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    weekday_departures: number;
    weekend_departures: number;
    avg_weekday_departures: number;
    avg_weekend_departures: number;
    active_weekdays: number;
    active_weekend_days: number;
    total_active_days: number;
};

type DayComparisonResponse = {
    metadata: {
        title: string;
        description: string;
        weekday_dates: number;
        weekend_dates: number;
        routes_displayed: number;
    };
    data: RouteComparisonData[];
};

type DayComparisonChartProps = {
    showExploreLink?: boolean;
};

export function DayComparisonChart({
    showExploreLink = false,
}: DayComparisonChartProps) {
    const [dataset, setDataset] =
        React.useState<DayComparisonResponse | null>(null);

    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        fetch("/data/day_comparison.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load day comparison data");
                }

                return response.json();
            })
            .then((result: DayComparisonResponse) => {
                setDataset(result);
            })
            .catch(() => setError(true));
    }, []);

    if (error) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Unable to load weekday and weekend comparison data.
                </CardContent>
            </Card>
        );
    }

    if (!dataset) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Loading day comparison data...
                </CardContent>
            </Card>
        );
    }

    const chartData = dataset.data
        .map((route) => {
            const difference =
                route.avg_weekend_departures -
                route.avg_weekday_departures;

            const percentage =
                route.avg_weekday_departures > 0
                    ? (difference / route.avg_weekday_departures) * 100
                    : 0;

            return {
                ...route,
                difference,
                percentage,
            };
        })
        .sort(
            (a, b) =>
                Math.abs(b.percentage) - Math.abs(a.percentage)
        )
        .slice(0, 10);

    const maxDifference = Math.max(
        ...chartData.map((route) => Math.abs(route.percentage)),
        1
    );

    const scaleMax = Math.ceil(maxDifference / 10) * 10;

    return (
        <Card className="relative border-white/5 bg-[#172A43]">
            {showExploreLink && (
                <Link
                    href="/day-comparison"
                    aria-label="Explore Day Comparison"
                    title="Explore Day Comparison"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}

            <CardHeader>
                <CardTitle className="text-base text-[#F8FAFC]">
                    Weekday vs Weekend Comparison
                </CardTitle>

                <CardDescription className="text-[#94A3B8]">
                    Percentage difference in average daily scheduled
                    departures across the 10 most contrasting routes
                </CardDescription>
            </CardHeader>

            <CardContent>
                {/* Direction legend */}
                <div className="mb-6 flex flex-wrap gap-5">
                    <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#7DD3FC]" />
                        <span className="text-xs text-[#CBD5E1]">
                            More weekday service
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#A78BFA]" />
                        <span className="text-xs text-[#CBD5E1]">
                            More weekend service
                        </span>
                    </div>
                </div>

                {/* Diverging bars */}
                <div className="space-y-5">
                    {chartData.map((route) => {
                        const barWidth =
                            (Math.abs(route.percentage) / scaleMax) * 46;

                        const isWeekendHigher = route.difference > 0;
                        const isEqual = route.difference === 0;

                        return (
                            <div
                                key={route.route_id}
                                className="group"
                                title={`${route.route_short_name} — ${route.route_long_name}`}
                            >
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-[#F8FAFC]">
                                            {route.route_short_name}
                                        </p>

                                        <p className="truncate text-[10px] text-[#94A3B8]">
                                            {route.route_long_name}
                                        </p>
                                    </div>

                                    <span
                                        className={`shrink-0 text-sm font-bold tabular-nums ${
                                            isEqual
                                                ? "text-[#CBD5E1]"
                                                : isWeekendHigher
                                                  ? "text-[#A78BFA]"
                                                  : "text-[#7DD3FC]"
                                        }`}
                                    >
                                        {route.percentage > 0 ? "+" : ""}
                                        {route.percentage.toFixed(1)}%
                                    </span>
                                </div>

                                <div className="relative h-6">
                                    <div className="absolute inset-0 rounded-md bg-[#101B2D]/70" />

                                    <div className="absolute left-1/2 top-0 z-10 h-full w-px bg-[#CBD5E1]/70" />

                                    {/* Weekday higher */}
                                    {!isEqual && !isWeekendHigher && (
                                        <div
                                            className="absolute right-1/2 top-1 h-4 rounded-l-sm bg-[#7DD3FC] transition-all duration-500 group-hover:brightness-125"
                                            style={{
                                                width: `${barWidth}%`,
                                            }}
                                            title={`Weekday service is ${Math.abs(route.percentage).toFixed(1)}% higher`}
                                        />
                                    )}

                                    {/* Weekend higher */}
                                    {!isEqual && isWeekendHigher && (
                                        <div
                                            className="absolute left-1/2 top-1 h-4 rounded-r-sm bg-[#A78BFA] transition-all duration-500 group-hover:brightness-125"
                                            style={{
                                                width: `${barWidth}%`,
                                            }}
                                            title={`Weekend service is ${route.percentage.toFixed(1)}% higher`}
                                        />
                                    )}

                                    {isEqual && (
                                        <div className="absolute left-1/2 top-1/2 z-20 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#CBD5E1]" />
                                    )}
                                </div>

                                <div className="mt-1 flex justify-between gap-3 text-[10px] text-[#64748B]">
                                    <span>
                                        Weekday{" "}
                                        {route.avg_weekday_departures.toFixed(1)}
                                        {" /day"}
                                    </span>

                                    <span>
                                        Weekend{" "}
                                        {route.avg_weekend_departures.toFixed(1)}
                                        {" /day"}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Scale */}
                <div className="mt-6 border-t border-white/10 pt-4">
                    <div className="flex justify-between text-[10px] text-[#64748B]">
                        <span>-{scaleMax}%</span>
                        <span>0% — Equal service</span>
                        <span>+{scaleMax}%</span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-5 text-xs text-[#94A3B8]">
                        <span>
                            Weekdays: {dataset.metadata.weekday_dates} days
                        </span>

                        <span>
                            Weekends: {dataset.metadata.weekend_dates} days
                        </span>

                        <span>10 routes displayed</span>
                    </div>

                    <p className="mt-3 text-xs leading-5 text-[#94A3B8]">
                        Percentage difference is calculated relative to
                        average weekday departures. Bars extending left
                        indicate stronger weekday service; bars extending
                        right indicate stronger weekend service. Averages
                        include calendar days with zero scheduled departures.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
