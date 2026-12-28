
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

type RoutePeakData = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    active_days: number;
    weekday_peak_hour: number;
    avg_weekday_departures: number;
    weekend_peak_hour: number;
    avg_weekend_departures: number;
    weekday_peak_label: string;
    weekend_peak_label: string;
};

type RoutePeakResponse = {
    metadata: {
        title: string;
        description: string;
        unit: string;
        weekday_dates: number;
        weekend_dates: number;
        minimum_active_days: number;
        routes_displayed: number;
        service_hour_note: string;
    };
    data: RoutePeakData[];
};

type RoutePeakChartProps = {
    showExploreLink?: boolean;
};

function getHourStyle(hour: number) {
    if (hour >= 5 && hour <= 10) {
        return {
            background: "bg-[#164E63]/50",
            border: "border-[#22D3EE]/20",
            accent: "text-[#67E8F9]",
            dot: "bg-[#67E8F9]",
        };
    }

    if (hour >= 11 && hour <= 15) {
        return {
            background: "bg-[#1E3A8A]/45",
            border: "border-[#60A5FA]/20",
            accent: "text-[#93C5FD]",
            dot: "bg-[#93C5FD]",
        };
    }

    if (hour >= 16 && hour <= 20) {
        return {
            background: "bg-[#4C1D95]/45",
            border: "border-[#A78BFA]/20",
            accent: "text-[#C4B5FD]",
            dot: "bg-[#C4B5FD]",
        };
    }

    return {
        background: "bg-[#334155]/45",
        border: "border-[#94A3B8]/20",
        accent: "text-[#CBD5E1]",
        dot: "bg-[#CBD5E1]",
    };
}

export function RoutePeakChart({
    showExploreLink = false,
}: RoutePeakChartProps) {
    const [dataset, setDataset] =
        React.useState<RoutePeakResponse | null>(null);

    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        fetch("/data/route_peak_hours.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load route peak-hour data");
                }

                return response.json();
            })
            .then((result: RoutePeakResponse) => {
                setDataset(result);
            })
            .catch(() => setError(true));
    }, []);

    if (error) {
        return (
            <Card className="h-full border-white/5 bg-[#172A43]">
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Unable to load route peak-hour data.
                </CardContent>
            </Card>
        );
    }

    if (!dataset) {
        return (
            <Card className="h-full border-white/5 bg-[#172A43]">
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Loading route peak-hour data...
                </CardContent>
            </Card>
        );
    }

    const chartData = [...dataset.data]
        .sort(
            (a, b) =>
                Math.max(b.avg_weekday_departures, b.avg_weekend_departures) -
                Math.max(a.avg_weekday_departures, a.avg_weekend_departures)
        )
        .slice(0, 10);

    const peakHours = [
        { label: "Early morning", range: "00:00–04:59", color: "bg-[#CBD5E1]" },
        { label: "Morning", range: "05:00–10:59", color: "bg-[#67E8F9]" },
        { label: "Midday", range: "11:00–15:59", color: "bg-[#93C5FD]" },
        { label: "Evening", range: "16:00–20:59", color: "bg-[#C4B5FD]" },
        { label: "Late night", range: "21:00–29:59", color: "bg-[#CBD5E1]" },
    ];

    return (
        <Card className="relative flex h-full flex-col border-white/5 bg-[#172A43]">
            {showExploreLink && (
                <Link
                    href="/peak-hours"
                    aria-label="Explore Route Peak Hours"
                    title="Explore Route Peak Hours"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}

            <CardHeader className="shrink-0">
                <CardTitle className="text-base text-[#F8FAFC]">
                    Route Peak Hours
                </CardTitle>

                <CardDescription className="text-[#94A3B8]">
                    Busiest scheduled service hour for each route,
                    comparing weekdays and weekends
                </CardDescription>
            </CardHeader>

            <CardContent className="flex min-h-0 flex-1 flex-col">
                <div className="mb-5 grid shrink-0 grid-cols-2 gap-3">
                    <div className="rounded-lg border border-[#7DD3FC]/15 bg-[#7DD3FC]/5 p-3">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-[#7DD3FC]">
                            Weekday analysis
                        </p>
                        <p className="mt-1 text-xl font-bold text-[#F8FAFC]">
                            {dataset.metadata.weekday_dates}
                        </p>
                        <p className="text-[10px] text-[#94A3B8]">
                            Calendar days
                        </p>
                    </div>

                    <div className="rounded-lg border border-[#A78BFA]/15 bg-[#A78BFA]/5 p-3">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-[#A78BFA]">
                            Weekend analysis
                        </p>
                        <p className="mt-1 text-xl font-bold text-[#F8FAFC]">
                            {dataset.metadata.weekend_dates}
                        </p>
                        <p className="text-[10px] text-[#94A3B8]">
                            Calendar days
                        </p>
                    </div>
                </div>

                <div className="mb-3 grid shrink-0 grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2 px-2">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                        Route
                    </span>

                    <span className="text-center text-[10px] font-semibold uppercase tracking-wider text-[#7DD3FC]">
                        Weekday peak
                    </span>

                    <span className="text-center text-[10px] font-semibold uppercase tracking-wider text-[#A78BFA]">
                        Weekend peak
                    </span>
                </div>

                <div className="flex min-h-[320px] flex-1 flex-col justify-between gap-2">
                    {chartData.map((route) => {
                        const weekdayStyle = getHourStyle(route.weekday_peak_hour);
                        const weekendStyle = getHourStyle(route.weekend_peak_hour);

                        return (
                            <div
                                key={route.route_id}
                                className="grid min-h-[54px] flex-1 grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)_minmax(0,1fr)] items-stretch gap-2"
                                title={`${route.route_short_name} — ${route.route_long_name}`}
                            >
                                <div className="flex min-w-0 flex-col justify-center py-2">
                                    <p className="text-sm font-bold text-[#F8FAFC]">
                                        {route.route_short_name}
                                    </p>

                                    <p className="mt-0.5 line-clamp-2 text-[9px] leading-4 text-[#94A3B8]">
                                        {route.route_long_name}
                                    </p>
                                </div>

                                <div
                                    className={`flex min-w-0 flex-col items-center justify-center rounded-lg border p-2 ${weekdayStyle.background} ${weekdayStyle.border}`}
                                >
                                    <div className="flex items-center gap-1.5">
                                        <span className={`h-1.5 w-1.5 rounded-full ${weekdayStyle.dot}`} />
                                        <span className={`text-base font-bold tabular-nums ${weekdayStyle.accent}`}>
                                            {route.weekday_peak_label}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-[10px] font-medium text-[#CBD5E1]">
                                        {route.avg_weekday_departures.toFixed(1)}
                                        <span className="ml-1 text-[#94A3B8]">/day</span>
                                    </p>
                                </div>

                                <div
                                    className={`flex min-w-0 flex-col items-center justify-center rounded-lg border p-2 ${weekendStyle.background} ${weekendStyle.border}`}
                                >
                                    <div className="flex items-center gap-1.5">
                                        <span className={`h-1.5 w-1.5 rounded-full ${weekendStyle.dot}`} />
                                        <span className={`text-base font-bold tabular-nums ${weekendStyle.accent}`}>
                                            {route.weekend_peak_label}
                                        </span>
                                    </div>

                                    <p className="mt-1 text-[10px] font-medium text-[#CBD5E1]">
                                        {route.avg_weekend_departures.toFixed(1)}
                                        <span className="ml-1 text-[#94A3B8]">/day</span>
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-5 shrink-0 border-t border-white/10 pt-4">
                    <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                        Peak-hour time bands
                    </p>

                    <div className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
                        {peakHours.map((period) => (
                            <div
                                key={period.label}
                                className="flex items-center gap-2"
                            >
                                <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${period.color}`} />

                                <div className="min-w-0">
                                    <p className="text-[10px] font-medium text-[#CBD5E1]">
                                        {period.label}
                                    </p>
                                    <p className="text-[9px] text-[#64748B]">
                                        {period.range}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>

                    <p className="mt-4 text-xs leading-5 text-[#94A3B8]">
                        Showing the 10 busiest routes by peak-hour scheduled
                        departures. Values represent average departures
                        during each route's peak hour per calendar day.{" "}
                        {dataset.metadata.service_hour_note}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
