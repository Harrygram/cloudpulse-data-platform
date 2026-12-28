
"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/dashboard/app-shell";
import { HourlyServiceChart } from "@/components/dashboard/charts/hourly-service-chart";
import {
    Activity,
    CalendarDays,
    Clock3,
    TrendingUp,
    Sunrise,
    Sun,
    Sunset,
    Moon,
    ArrowUpRight,
    } from "lucide-react";

    type HourlyData = {
    service_hour: number;
    service_hour_label: string;
    avg_weekday_departures: number;
    avg_weekend_departures: number;
    };

    type HourlyResponse = {
    metadata: {
        weekday_dates: number;
        weekend_dates: number;
        service_hour_note: string;
    };
    data: HourlyData[];
    };

    const periods = [
    {
        label: "Early morning",
        range: "00:00–05:00",
        start: 0,
        end: 5,
        icon: Sunrise,
    },
    {
        label: "Morning peak",
        range: "06:00–09:00",
        start: 6,
        end: 9,
        icon: Sun,
    },
    {
        label: "Daytime",
        range: "10:00–14:00",
        start: 10,
        end: 14,
        icon: Activity,
    },
    {
        label: "Evening peak",
        range: "15:00–18:00",
        start: 15,
        end: 18,
        icon: Sunset,
    },
    {
        label: "Night",
        range: "19:00–23:00",
        start: 19,
        end: 23,
        icon: Moon,
    },
    {
        label: "Extended hours",
        range: "+00:00–+05:00",
        start: 24,
        end: 29,
        icon: Clock3,
    },
    ];

    const formatNumber = (value: number) =>
    value.toLocaleString("en-AU", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });

    export default function ServicePatternsPage() {
    const [response, setResponse] = useState<HourlyResponse | null>(null);

    useEffect(() => {
        fetch("/data/hourly_service_patterns.json")
        .then((res) => {
            if (!res.ok) throw new Error("Unable to load hourly service data");
            return res.json();
        })
        .then((data: HourlyResponse) => setResponse(data))
        .catch((error) => console.error(error));
    }, []);

    const analysis = useMemo(() => {
        if (!response) return null;

        const data = response.data;

        const weekdayPeak = data.reduce((best, current) =>
        current.avg_weekday_departures > best.avg_weekday_departures
            ? current
            : best
        );

        const weekendPeak = data.reduce((best, current) =>
        current.avg_weekend_departures > best.avg_weekend_departures
            ? current
            : best
        );

        const periodBreakdown = periods.map((period) => {
        const matchingHours = data.filter(
            (item) =>
            item.service_hour >= period.start &&
            item.service_hour <= period.end
        );

        const weekdayAverage =
            matchingHours.reduce(
            (sum, item) => sum + item.avg_weekday_departures,
            0
            ) / matchingHours.length;

        const weekendAverage =
            matchingHours.reduce(
            (sum, item) => sum + item.avg_weekend_departures,
            0
            ) / matchingHours.length;

        return {
            ...period,
            weekdayAverage,
            weekendAverage,
        };
        });

        return {
        weekdayPeak,
        weekendPeak,
        periodBreakdown,
        };
    }, [response]);

    const metrics = [
        {
        label: "Operating dates",
        value: "61",
        detail: "Total feed coverage",
        icon: CalendarDays,
        },
        {
        label: "Weekdays",
        value: "43",
        detail: "Monday to Friday",
        icon: Activity,
        },
        {
        label: "Weekend days",
        value: "18",
        detail: "Saturday and Sunday",
        icon: Clock3,
        },
        {
        label: "Service hours",
        value: "30",
        detail: "Including extended hours",
        icon: TrendingUp,
        },
    ];

    return (
        <AppShell>
        <section className="mx-auto w-full max-w-[1600px] space-y-6 sm:space-y-8">

            {/* Page heading */}
            <div>
            <p className="text-xs font-medium tracking-wider text-primary sm:text-sm">
                ANALYTICS / SERVICE PATTERNS
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Service Patterns
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                Explore how scheduled public transport services operate
                throughout the day across South East Queensland. Analyse
                hourly frequency, compare weekday and weekend demand
                patterns, and examine service availability across different
                operating periods.
            </p>
            </div>

            {/* KPI cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            {metrics.map((metric) => {
                const Icon = metric.icon;

                return (
                <div
                    key={metric.label}
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-white/5 bg-[#172A43] p-4 sm:gap-4 sm:p-5"
                >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:size-11">
                    <Icon size={20} />
                    </div>

                    <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                        {metric.label}
                    </p>
                    <p className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                        {metric.value}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted-foreground sm:text-xs">
                        {metric.detail}
                    </p>
                    </div>
                </div>
                );
            })}
            </div>

            {/* Hourly chart */}
            <div className="min-w-0 [&>*]:h-full">
            <HourlyServiceChart />
            </div>

            {/* Peak hour analysis */}
            <div className="space-y-4">
            <div>
                <h2 className="text-lg font-semibold text-foreground">
                Peak Hour Analysis
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                Identify the busiest scheduled service hours across each day type.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sky-400">
                    <Sunrise size={19} />
                    <h3 className="text-sm font-semibold text-foreground">
                        Weekday peak
                    </h3>
                    </div>
                    <ArrowUpRight size={18} className="text-sky-400" />
                </div>

                {analysis && (
                    <>
                    <p className="mt-5 text-3xl font-bold text-foreground sm:text-4xl">
                        {analysis.weekdayPeak.service_hour_label}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {formatNumber(
                        analysis.weekdayPeak.avg_weekday_departures
                        )}{" "}
                        average scheduled departures
                    </p>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#0B1729]">
                        <div className="h-full w-full rounded-full bg-sky-400" />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                        Highest weekday frequency
                    </p>
                    </>
                )}
                </div>

                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-indigo-400">
                    <Sun size={19} />
                    <h3 className="text-sm font-semibold text-foreground">
                        Weekend peak
                    </h3>
                    </div>
                    <ArrowUpRight size={18} className="text-indigo-400" />
                </div>

                {analysis && (
                    <>
                    <p className="mt-5 text-3xl font-bold text-foreground sm:text-4xl">
                        {analysis.weekendPeak.service_hour_label}
                    </p>
                    <p className="mt-2 text-sm text-muted-foreground">
                        {formatNumber(
                        analysis.weekendPeak.avg_weekend_departures
                        )}{" "}
                        average scheduled departures
                    </p>
                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[#0B1729]">
                        <div className="h-full w-full rounded-full bg-indigo-400" />
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                        Highest weekend frequency
                    </p>
                    </>
                )}
                </div>
            </div>
            </div>

            {/* Service period breakdown */}
            <div className="space-y-4">
            <div>
                <h2 className="text-lg font-semibold text-foreground">
                Service Period Breakdown
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                Average scheduled departures per hour across six operating periods.
                </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                <div className="overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-sm">
                    <thead className="border-b border-white/5 bg-[#0B1729]/50 text-xs text-muted-foreground">
                    <tr>
                        <th className="px-5 py-4 font-medium">Service period</th>
                        <th className="px-5 py-4 font-medium">Hours</th>
                        <th className="px-5 py-4 text-right font-medium">
                        Weekday avg.
                        </th>
                        <th className="px-5 py-4 text-right font-medium">
                        Weekend avg.
                        </th>
                    </tr>
                    </thead>

                    <tbody className="divide-y divide-white/5">
                    {analysis?.periodBreakdown.map((period) => {
                        const Icon = period.icon;

                        return (
                        <tr
                            key={period.label}
                            className="transition-colors hover:bg-white/[0.025]"
                        >
                            <td className="px-5 py-4">
                            <div className="flex items-center gap-3">
                                <Icon size={17} className="shrink-0 text-sky-400" />
                                <span className="font-medium text-foreground">
                                {period.label}
                                </span>
                            </div>
                            </td>

                            <td className="px-5 py-4 text-muted-foreground">
                            {period.range}
                            </td>

                            <td className="px-5 py-4 text-right font-medium tabular-nums text-sky-300">
                            {formatNumber(period.weekdayAverage)}
                            </td>

                            <td className="px-5 py-4 text-right font-medium tabular-nums text-indigo-300">
                            {formatNumber(period.weekendAverage)}
                            </td>
                        </tr>
                        );
                    })}
                    </tbody>
                </table>
                </div>

                <div className="border-t border-white/5 px-5 py-3">
                <p className="text-xs text-muted-foreground">
                    Figures represent average scheduled departures per service hour
                    within each period.
                </p>
                </div>
            </div>
            </div>

            {/* Interpretation */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                <div className="flex items-center gap-2">
                <Activity size={18} className="text-sky-400" />
                <h2 className="text-sm font-semibold text-foreground">
                    Weekday and weekend differences
                </h2>
                </div>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Weekdays show a pronounced morning peak, with scheduled
                services increasing sharply during the early commuting
                period. Weekend services follow a more gradual pattern,
                reaching their highest average frequency later in the morning.
                </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                <div className="flex items-center gap-2">
                <Clock3 size={18} className="text-cyan-400" />
                <h2 className="text-sm font-semibold text-foreground">
                    Extended service hours
                </h2>
                </div>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                The GTFS feed includes service-hour values beyond midnight.
                Hours 24–29 represent extended GTFS service hours after
                service-day midnight, rather than ordinary clock-hour labels.
                </p>
            </div>
            </div>

            {/* Data source */}
            <p className="border-t border-border/60 pt-4 text-[11px] leading-5 text-muted-foreground sm:text-xs">
            Source: Translink SEQ scheduled GTFS feed. Coverage: 26 November
            2026 to 25 January 2027. Values represent average scheduled
            departures, not actual passenger demand or real-time arrivals.
            </p>

        </section>
        </AppShell>
    );
}
