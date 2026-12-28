
"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/dashboard/app-shell";
import { RoutePeakChart } from "@/components/dashboard/charts/route-peak-chart";
import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    CalendarDays,
    Clock3,
    Search,
    Sunrise,
    Sun,
    TrendingUp,
    Route,
    Trophy,
} from "lucide-react";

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

type PeakResponse = {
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

const formatNumber = (value: number) =>
    value.toLocaleString("en-AU", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
    });

const formatHour = (hour: number) =>
    `${String(hour).padStart(2, "0")}:00`;

function getPercentageChange(weekday: number, weekend: number) {
    if (weekday === 0) return 0;
    return ((weekend - weekday) / weekday) * 100;
}

function getHourDistribution(data: RoutePeakData[], period: "weekday" | "weekend") {
    const counts = new Map<number, number>();

    data.forEach((route) => {
        const hour =
            period === "weekday"
                ? route.weekday_peak_hour
                : route.weekend_peak_hour;

        counts.set(hour, (counts.get(hour) ?? 0) + 1);
    });

    return [...counts.entries()]
        .map(([hour, count]) => ({ hour, count }))
        .sort((a, b) => a.hour - b.hour);
}

function getMostCommonHour(data: { hour: number; count: number }[]) {
    return [...data].sort(
        (a, b) => b.count - a.count || a.hour - b.hour
    )[0];
}

export default function PeakHoursPage() {
    const [response, setResponse] = useState<PeakResponse | null>(null);
    const [error, setError] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        let cancelled = false;

        fetch("/data/route_peak_hours.json")
            .then((res) => {
                if (!res.ok) {
                    throw new Error("Unable to load peak-hour data");
                }
                return res.json();
            })
            .then((data: PeakResponse) => {
                if (!cancelled) setResponse(data);
            })
            .catch(() => {
                if (!cancelled) setError(true);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const analysis = useMemo(() => {
        if (!response || response.data.length === 0) return null;

        const data = response.data;

        const weekdayRanking = [...data].sort(
            (a, b) =>
                b.avg_weekday_departures - a.avg_weekday_departures
        );

        const weekendRanking = [...data].sort(
            (a, b) =>
                b.avg_weekend_departures - a.avg_weekend_departures
        );

        const weekdayDistribution = getHourDistribution(data, "weekday");
        const weekendDistribution = getHourDistribution(data, "weekend");

        const commonWeekdayHour = getMostCommonHour(weekdayDistribution);
        const commonWeekendHour = getMostCommonHour(weekendDistribution);

        const averageWeekdayPeak =
            data.reduce(
                (sum, route) => sum + route.avg_weekday_departures,
                0
            ) / data.length;

        const averageWeekendPeak =
            data.reduce(
                (sum, route) => sum + route.avg_weekend_departures,
                0
            ) / data.length;

        const percentageChange = getPercentageChange(
            averageWeekdayPeak,
            averageWeekendPeak
        );

        const samePeakHourRoutes = data.filter(
            (route) =>
                route.weekday_peak_hour === route.weekend_peak_hour
        ).length;

        const differentPeakHourRoutes = data.length - samePeakHourRoutes;

        const weekdayMorningRoutes = data.filter(
            (route) =>
                route.weekday_peak_hour >= 5 &&
                route.weekday_peak_hour <= 11
        ).length;

        const weekendMorningRoutes = data.filter(
            (route) =>
                route.weekend_peak_hour >= 5 &&
                route.weekend_peak_hour <= 11
        ).length;

        const weekdayAfternoonRoutes = data.filter(
            (route) =>
                route.weekday_peak_hour >= 12 &&
                route.weekday_peak_hour <= 17
        ).length;

        const weekendAfternoonRoutes = data.filter(
            (route) =>
                route.weekend_peak_hour >= 12 &&
                route.weekend_peak_hour <= 17
        ).length;

        const hours = [
            ...new Set([
                ...weekdayDistribution.map((item) => item.hour),
                ...weekendDistribution.map((item) => item.hour),
            ]),
        ].sort((a, b) => a - b);

        const maxDistribution = Math.max(
            ...weekdayDistribution.map((item) => item.count),
            ...weekendDistribution.map((item) => item.count),
            1
        );

        return {
            weekdayRanking,
            weekendRanking,
            weekdayDistribution,
            weekendDistribution,
            commonWeekdayHour,
            commonWeekendHour,
            averageWeekdayPeak,
            averageWeekendPeak,
            percentageChange,
            samePeakHourRoutes,
            differentPeakHourRoutes,
            weekdayMorningRoutes,
            weekendMorningRoutes,
            weekdayAfternoonRoutes,
            weekendAfternoonRoutes,
            hours,
            maxDistribution,
        };
    }, [response]);

    const filteredRoutes = useMemo(() => {
        if (!response) return [];

        const query = search.trim().toLowerCase();

        return [...response.data]
            .filter(
                (route) =>
                    !query ||
                    route.route_short_name.toLowerCase().includes(query) ||
                    route.route_long_name.toLowerCase().includes(query) ||
                    route.route_id.toLowerCase().includes(query)
            )
            .sort(
                (a, b) =>
                    b.avg_weekday_departures -
                    a.avg_weekday_departures
            );
    }, [response, search]);

    const metrics = response
        ? [
              {
                  label: "Routes analysed",
                  value: response.metadata.routes_displayed.toString(),
                  detail: "Qualifying routes",
                  icon: Route,
              },
              {
                  label: "Weekday dates",
                  value: response.metadata.weekday_dates.toString(),
                  detail: "Monday to Friday",
                  icon: CalendarDays,
              },
              {
                  label: "Weekend dates",
                  value: response.metadata.weekend_dates.toString(),
                  detail: "Saturday and Sunday",
                  icon: Activity,
              },
              {
                  label: "Minimum active days",
                  value: response.metadata.minimum_active_days.toString(),
                  detail: "Route qualification threshold",
                  icon: TrendingUp,
              },
          ]
        : [];

    return (
        <AppShell>
            <section className="mx-auto w-full max-w-[1600px] space-y-6 sm:space-y-8">
                {/* Page heading */}
                <div>
                    <p className="text-xs font-medium tracking-wider text-primary sm:text-sm">
                        ANALYTICS / PEAK HOURS
                    </p>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Peak Hours
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                        Examine the busiest scheduled service hours across
                        individual South East Queensland routes. Compare
                        weekday and weekend peak periods, identify routes
                        with the highest peak-hour frequency, and explore
                        how route-level service patterns differ.
                    </p>
                </div>

                {/* Loading and error states */}
                {error && (
                    <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-300">
                        Unable to load peak-hour data. Check that
                        route_peak_hours.json is available in public/data.
                    </div>
                )}

                {!response && !error && (
                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-6 text-sm text-muted-foreground">
                        Loading peak-hour analysis...
                    </div>
                )}

                {response && analysis && (
                    <>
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

                        {/* Existing main route peak chart - preserved */}
                        <div className="min-w-0 [&>*]:h-full">
                            <RoutePeakChart />
                        </div>

                        {/* Peak-hour distribution heatmap */}
                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Peak-Hour Distribution
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Number of analysed routes reaching their
                                    highest scheduled frequency at each service hour.
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                <div className="mb-5 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <span className="size-2.5 rounded-sm bg-sky-400" />
                                        Weekday peaks
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="size-2.5 rounded-sm bg-indigo-400" />
                                        Weekend peaks
                                    </div>
                                </div>

                                <div className="space-y-5">
                                    {[
                                        {
                                            label: "Weekdays",
                                            color: "bg-sky-400",
                                            textColor: "text-sky-300",
                                            distribution: analysis.weekdayDistribution,
                                        },
                                        {
                                            label: "Weekends",
                                            color: "bg-indigo-400",
                                            textColor: "text-indigo-300",
                                            distribution: analysis.weekendDistribution,
                                        },
                                    ].map((period) => (
                                        <div key={period.label}>
                                            <div className="mb-3 flex items-center justify-between">
                                                <p className="text-sm font-medium text-foreground">
                                                    {period.label}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {response.data.length} routes
                                                </p>
                                            </div>

                                            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
                                                {analysis.hours.map((hour) => {
                                                    const item =
                                                        period.distribution.find(
                                                            (entry) => entry.hour === hour
                                                        );

                                                    const count = item?.count ?? 0;
                                                    const intensity =
                                                        count === 0
                                                            ? 0
                                                            : Math.max(
                                                                  15,
                                                                  (count /
                                                                      analysis.maxDistribution) *
                                                                      100
                                                              );

                                                    return (
                                                        <div
                                                            key={`${period.label}-${hour}`}
                                                            className="rounded-lg border border-white/5 bg-[#0B1729]/50 p-2 text-center"
                                                        >
                                                            <p className="text-[10px] text-muted-foreground sm:text-xs">
                                                                {formatHour(hour)}
                                                            </p>
                                                            <div className="mt-2 flex h-10 items-end justify-center">
                                                                <div
                                                                    className={`w-full max-w-10 rounded-t-sm ${period.color}`}
                                                                    style={{
                                                                        height: `${count === 0 ? 0 : intensity}%`,
                                                                        opacity:
                                                                            count === 0
                                                                                ? 0
                                                                                : 0.35 +
                                                                                  (count /
                                                                                      analysis.maxDistribution) *
                                                                                      0.65,
                                                                    }}
                                                                />
                                                            </div>
                                                            <p
                                                                className={`mt-2 text-sm font-semibold tabular-nums ${period.textColor}`}
                                                            >
                                                                {count}
                                                            </p>
                                                            <p className="text-[9px] text-muted-foreground">
                                                                routes
                                                            </p>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <p className="mt-5 border-t border-white/5 pt-4 text-xs leading-5 text-muted-foreground">
                                    Each value represents the number of routes
                                    whose highest scheduled departure frequency
                                    occurs during that service hour. Hours are
                                    based on GTFS service time.
                                </p>
                            </div>
                        </div>

                        {/* Weekday vs weekend comparison */}
                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Weekday vs Weekend Comparison
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Compare the average peak-hour departure
                                    frequency across the analysed routes.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2 text-sky-400">
                                        <CalendarDays size={18} />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Weekday average
                                        </h3>
                                    </div>

                                    <p className="mt-4 text-3xl font-bold text-sky-300 sm:text-4xl">
                                        {formatNumber(analysis.averageWeekdayPeak)}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Average peak departures per route per day
                                    </p>

                                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#0B1729]">
                                        <div className="h-full rounded-full bg-sky-400" style={{ width: "100%" }} />
                                    </div>

                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Based on {response.metadata.weekday_dates} weekdays
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2 text-indigo-400">
                                        <Sun size={18} />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Weekend average
                                        </h3>
                                    </div>

                                    <p className="mt-4 text-3xl font-bold text-indigo-300 sm:text-4xl">
                                        {formatNumber(analysis.averageWeekendPeak)}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Average peak departures per route per day
                                    </p>

                                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#0B1729]">
                                        <div
                                            className="h-full rounded-full bg-indigo-400"
                                            style={{
                                                width: `${
                                                    analysis.averageWeekdayPeak > 0
                                                        ? Math.min(
                                                              100,
                                                              (analysis.averageWeekendPeak /
                                                                  analysis.averageWeekdayPeak) *
                                                                  100
                                                          )
                                                        : 0
                                                }%`,
                                            }}
                                        />
                                    </div>

                                    <p className="mt-2 text-xs text-muted-foreground">
                                        Based on {response.metadata.weekend_dates} weekend days
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-semibold text-foreground">
                                            Weekend peak-frequency difference
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Relative to the weekday average across routes
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        {analysis.percentageChange >= 0 ? (
                                            <ArrowUpRight className="text-emerald-400" size={20} />
                                        ) : (
                                            <ArrowDownRight className="text-amber-400" size={20} />
                                        )}
                                        <p className={`text-2xl font-bold tabular-nums ${
                                            analysis.percentageChange >= 0
                                                ? "text-emerald-300"
                                                : "text-amber-300"
                                        }`}>
                                            {analysis.percentageChange > 0 ? "+" : ""}
                                            {analysis.percentageChange.toFixed(1)}%
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Top route rankings */}
                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Peak Frequency Rankings
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Five routes with the highest average scheduled
                                    departures during their respective peak hours.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                {[
                                    {
                                        title: "Top Weekday Routes",
                                        icon: Sunrise,
                                        color: "text-sky-300",
                                        ranking: analysis.weekdayRanking.slice(0, 5),
                                        period: "weekday" as const,
                                    },
                                    {
                                        title: "Top Weekend Routes",
                                        icon: Sun,
                                        color: "text-indigo-300",
                                        ranking: analysis.weekendRanking.slice(0, 5),
                                        period: "weekend" as const,
                                    },
                                ].map((group) => {
                                    const Icon = group.icon;

                                    return (
                                        <div
                                            key={group.title}
                                            className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6"
                                        >
                                            <div className="mb-5 flex items-center gap-2">
                                                <Trophy size={18} className={group.color} />
                                                <h3 className="text-sm font-semibold text-foreground">
                                                    {group.title}
                                                </h3>
                                            </div>

                                            <div className="space-y-4">
                                                {group.ranking.map((route, index) => {
                                                    const departures =
                                                        group.period === "weekday"
                                                            ? route.avg_weekday_departures
                                                            : route.avg_weekend_departures;

                                                    const peakLabel =
                                                        group.period === "weekday"
                                                            ? route.weekday_peak_label
                                                            : route.weekend_peak_label;

                                                    const maximum =
                                                        group.ranking[0]
                                                            ? group.period === "weekday"
                                                                ? group.ranking[0].avg_weekday_departures
                                                                : group.ranking[0].avg_weekend_departures
                                                            : 1;

                                                    return (
                                                        <div key={route.route_id}>
                                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                                <div className="flex min-w-0 items-center gap-3">
                                                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/5 text-xs font-semibold text-muted-foreground">
                                                                        {index + 1}
                                                                    </span>
                                                                    <div className="min-w-0">
                                                                        <p className="text-sm font-semibold text-foreground">
                                                                            {route.route_short_name}
                                                                        </p>
                                                                        <p className="truncate text-xs text-muted-foreground">
                                                                            {route.route_long_name}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <div className="shrink-0 text-right">
                                                                    <p className={`text-sm font-bold tabular-nums ${group.color}`}>
                                                                        {formatNumber(departures)}
                                                                    </p>
                                                                    <p className="text-[10px] text-muted-foreground">
                                                                        {peakLabel}
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="h-1.5 overflow-hidden rounded-full bg-[#0B1729]">
                                                                <div
                                                                    className={`h-full rounded-full ${
                                                                        group.period === "weekday"
                                                                            ? "bg-sky-400"
                                                                            : "bg-indigo-400"
                                                                    }`}
                                                                    style={{
                                                                        width: `${maximum > 0 ? (departures / maximum) * 100 : 0}%`,
                                                                    }}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>

                                            <p className="mt-5 border-t border-white/5 pt-3 text-xs text-muted-foreground">
                                                Average scheduled departures per day at each route's peak hour.
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Dynamic insights */}
                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Analytical Insights
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Observations generated from the current route-level peak-hour dataset.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2 text-sky-400">
                                        <Clock3 size={18} />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Dominant weekday peak
                                        </h3>
                                    </div>

                                    <p className="mt-4 text-2xl font-bold text-sky-300">
                                        {formatHour(analysis.commonWeekdayHour.hour)}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        {analysis.commonWeekdayHour.count} out of{" "}
                                        {response.data.length} routes reach their
                                        weekday peak at this hour.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2 text-indigo-400">
                                        <BarChart3 size={18} />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Dominant weekend peak
                                        </h3>
                                    </div>

                                    <p className="mt-4 text-2xl font-bold text-indigo-300">
                                        {formatHour(analysis.commonWeekendHour.hour)}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        {analysis.commonWeekendHour.count} out of{" "}
                                        {response.data.length} routes reach their
                                        weekend peak at this hour.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2 text-emerald-400">
                                        <Activity size={18} />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Peak-hour consistency
                                        </h3>
                                    </div>

                                    <p className="mt-4 text-2xl font-bold text-emerald-300">
                                        {analysis.samePeakHourRoutes} routes
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        These routes have the same peak service
                                        hour on weekdays and weekends. The other{" "}
                                        {analysis.differentPeakHourRoutes} routes
                                        have different peak hours.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2 text-amber-400">
                                        <TrendingUp size={18} />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Morning peak concentration
                                        </h3>
                                    </div>

                                    <p className="mt-4 text-2xl font-bold text-amber-300">
                                        {analysis.weekdayMorningRoutes} / {analysis.weekendMorningRoutes}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        Routes with morning peaks on weekdays
                                        and weekends respectively, using the
                                        05:00–11:00 service-hour window.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Route-level breakdown */}
                        <div className="space-y-4">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                                <div>
                                    <h2 className="text-lg font-semibold text-foreground">
                                        Route Peak-Hour Breakdown
                                    </h2>
                                    <p className="mt-1 text-sm text-muted-foreground">
                                        Search and compare peak hours and average
                                        peak frequencies for individual routes.
                                    </p>
                                </div>

                                <div className="relative w-full sm:max-w-xs">
                                    <Search
                                        size={16}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    />
                                    <input
                                        value={search}
                                        onChange={(event) => setSearch(event.target.value)}
                                        placeholder="Search routes..."
                                        className="h-10 w-full rounded-lg border border-white/10 bg-[#172A43] pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary/50"
                                    />
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[760px] text-left text-sm">
                                        <thead className="border-b border-white/5 bg-[#0B1729]/50 text-xs text-muted-foreground">
                                            <tr>
                                                <th className="px-5 py-4 font-medium">Route</th>
                                                <th className="px-5 py-4 font-medium">Weekday peak</th>
                                                <th className="px-5 py-4 text-right font-medium">Weekday avg.</th>
                                                <th className="px-5 py-4 font-medium">Weekend peak</th>
                                                <th className="px-5 py-4 text-right font-medium">Weekend avg.</th>
                                                <th className="px-5 py-4 text-right font-medium">Active days</th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-white/5">
                                            {filteredRoutes.map((route) => (
                                                <tr
                                                    key={route.route_id}
                                                    className="transition-colors hover:bg-white/[0.025]"
                                                >
                                                    <td className="px-5 py-4">
                                                        <p className="font-semibold text-foreground">
                                                            {route.route_short_name}
                                                        </p>
                                                        <p className="mt-0.5 max-w-[240px] truncate text-xs text-muted-foreground">
                                                            {route.route_long_name}
                                                        </p>
                                                    </td>

                                                    <td className="px-5 py-4 font-medium text-sky-300">
                                                        {route.weekday_peak_label}
                                                    </td>

                                                    <td className="px-5 py-4 text-right tabular-nums text-foreground">
                                                        {formatNumber(route.avg_weekday_departures)}
                                                    </td>

                                                    <td className="px-5 py-4 font-medium text-indigo-300">
                                                        {route.weekend_peak_label}
                                                    </td>

                                                    <td className="px-5 py-4 text-right tabular-nums text-foreground">
                                                        {formatNumber(route.avg_weekend_departures)}
                                                    </td>

                                                    <td className="px-5 py-4 text-right tabular-nums text-muted-foreground">
                                                        {route.active_days}
                                                    </td>
                                                </tr>
                                            ))}

                                            {filteredRoutes.length === 0 && (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className="px-5 py-10 text-center text-sm text-muted-foreground"
                                                    >
                                                        No matching routes found.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="border-t border-white/5 px-5 py-3">
                                    <p className="text-xs text-muted-foreground">
                                        Showing {filteredRoutes.length} of{" "}
                                        {response.data.length} qualifying routes.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Interpretation and methodology */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                <div className="flex items-center gap-2">
                                    <Activity size={18} className="text-sky-400" />
                                    <h2 className="text-sm font-semibold text-foreground">
                                        Interpreting route-level peaks
                                    </h2>
                                </div>

                                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                    Each route has its own busiest scheduled
                                    service hour. Comparing weekday and weekend
                                    peaks helps identify differences in route
                                    operating patterns. A peak-hour value
                                    represents the busiest hour, not total
                                    daily service frequency.
                                </p>
                            </div>

                            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                <div className="flex items-center gap-2">
                                    <Clock3 size={18} className="text-cyan-400" />
                                    <h2 className="text-sm font-semibold text-foreground">
                                        Understanding extended hours
                                    </h2>
                                </div>

                                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                    GTFS service hours 24–29 represent extended
                                    service after service-day midnight. They are
                                    not ordinary clock-hour values. Peak-hour
                                    comparisons retain these extended
                                    service-hour definitions.
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                            <h2 className="text-sm font-semibold text-foreground">
                                Analysis Methodology
                            </h2>

                            <div className="mt-3 grid grid-cols-1 gap-4 text-sm text-muted-foreground sm:grid-cols-3">
                                <div>
                                    <p className="font-medium text-foreground">
                                        Peak-hour identification
                                    </p>
                                    <p className="mt-1 leading-6">
                                        The peak hour is the service hour with
                                        the highest scheduled departure frequency
                                        for each route and day type.
                                    </p>
                                </div>

                                <div>
                                    <p className="font-medium text-foreground">
                                        Daily averages
                                    </p>
                                    <p className="mt-1 leading-6">
                                        Departure counts are averaged across
                                        the corresponding weekday or weekend
                                        calendar dates.
                                    </p>
                                </div>

                                <div>
                                    <p className="font-medium text-foreground">
                                        Route qualification
                                    </p>
                                    <p className="mt-1 leading-6">
                                        Routes must meet the minimum active-day
                                        threshold of{" "}
                                        {response.metadata.minimum_active_days}{" "}
                                        days to be included.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Data source */}
                        <p className="border-t border-border/60 pt-4 text-[11px] leading-5 text-muted-foreground sm:text-xs">
                            Source: Translink SEQ scheduled GTFS feed.
                            Analysis covers 26 November 2026 to 25 January
                            2027, using {response.metadata.weekday_dates} weekdays
                            and {response.metadata.weekend_dates} weekend days.
                            Values represent scheduled departures, not actual
                            passenger demand or real-time arrivals.
                        </p>
                    </>
                )}
            </section>
        </AppShell>
    );
}
