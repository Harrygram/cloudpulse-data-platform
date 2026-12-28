
"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "@/components/dashboard/app-shell";
import { DayComparisonChart } from "@/components/dashboard/charts/day-comparison-chart";
import {
    Activity,
    ArrowDownRight,
    ArrowUpRight,
    BarChart3,
    CalendarDays,
    Search,
    Trophy,
    TrendingUp,
    Users,
} from "lucide-react";

type RouteData = {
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

type ComparisonResponse = {
    metadata: {
        title: string;
        description: string;
        unit: string;
        weekday_dates: number;
        weekend_dates: number;
        minimum_active_days: number;
        routes_displayed: number;
    };
    data: RouteData[];
};

const formatNumber = (value: number) =>
    value.toLocaleString("en-AU", {
        maximumFractionDigits: 1,
    });

const formatInteger = (value: number) =>
    Math.round(value).toLocaleString("en-AU");

const getDifference = (route: RouteData) => {
    if (route.avg_weekday_departures === 0) return 0;

    return (
        ((route.avg_weekend_departures -
            route.avg_weekday_departures) /
            route.avg_weekday_departures) *
        100
    );
};

export default function DayComparisonPage() {
    const [dataset, setDataset] =
        useState<ComparisonResponse | null>(null);

    const [error, setError] = useState(false);
    const [search, setSearch] = useState("");
    const [sortBy, setSortBy] = useState<
        "weekday" | "weekend" | "difference"
    >("weekday");

    useEffect(() => {
        fetch("/data/day_comparison.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load comparison data");
                }

                return response.json();
            })
            .then((result: ComparisonResponse) => {
                setDataset(result);
            })
            .catch(() => setError(true));
    }, []);

    const analysis = useMemo(() => {
        if (!dataset || dataset.data.length === 0) return null;

        const routes = dataset.data;

        const totalWeekdayDepartures = routes.reduce(
            (sum, route) => sum + route.weekday_departures,
            0
        );

        const totalWeekendDepartures = routes.reduce(
            (sum, route) => sum + route.weekend_departures,
            0
        );

        const averageWeekdayDepartures = routes.reduce(
            (sum, route) => sum + route.avg_weekday_departures,
            0
        );

        const averageWeekendDepartures = routes.reduce(
            (sum, route) => sum + route.avg_weekend_departures,
            0
        );

        const weekdayHigher = routes.filter(
            (route) =>
                route.avg_weekday_departures >
                route.avg_weekend_departures
        );

        const weekendHigher = routes.filter(
            (route) =>
                route.avg_weekend_departures >
                route.avg_weekday_departures
        );

        const weekdayLeader = [...routes].sort(
            (a, b) =>
                b.avg_weekday_departures -
                a.avg_weekday_departures
        )[0];

        const weekendLeader = [...routes].sort(
            (a, b) =>
                b.avg_weekend_departures -
                a.avg_weekend_departures
        )[0];

        const largestWeekdayDifference = [...routes].sort(
            (a, b) => getDifference(a) - getDifference(b)
        )[0];

        const largestWeekendDifference = [...routes].sort(
            (a, b) => getDifference(b) - getDifference(a)
        )[0];

        const averageDifference =
            averageWeekdayDepartures > 0
                ? ((averageWeekendDepartures -
                    averageWeekdayDepartures) /
                    averageWeekdayDepartures) *
                  100
                : 0;

        return {
            routes,
            totalWeekdayDepartures,
            totalWeekendDepartures,
            averageWeekdayDepartures,
            averageWeekendDepartures,
            weekdayHigher,
            weekendHigher,
            weekdayLeader,
            weekendLeader,
            largestWeekdayDifference,
            largestWeekendDifference,
            averageDifference,
        };
    }, [dataset]);

    const weekdayRanking = useMemo(() => {
        if (!analysis) return [];

        return [...analysis.routes]
            .sort(
                (a, b) =>
                    b.avg_weekday_departures -
                    a.avg_weekday_departures
            )
            .slice(0, 5);
    }, [analysis]);

    const weekendRanking = useMemo(() => {
        if (!analysis) return [];

        return [...analysis.routes]
            .sort(
                (a, b) =>
                    b.avg_weekend_departures -
                    a.avg_weekend_departures
            )
            .slice(0, 5);
    }, [analysis]);

    // Select the 10 busiest routes for the grouped comparison chart.
    const chartRoutes = useMemo(() => {
        if (!analysis) return [];

        return [...analysis.routes]
            .sort(
                (a, b) =>
                    b.avg_weekday_departures +
                    b.avg_weekend_departures -
                    (a.avg_weekday_departures +
                        a.avg_weekend_departures)
            )
            .slice(0, 10);
    }, [analysis]);

    const filteredRoutes = useMemo(() => {
        if (!analysis) return [];

        const query = search.trim().toLowerCase();

        return analysis.routes
            .filter(
                (route) =>
                    route.route_short_name
                        .toLowerCase()
                        .includes(query) ||
                    route.route_long_name
                        .toLowerCase()
                        .includes(query) ||
                    route.route_id.toLowerCase().includes(query)
            )
            .sort((a, b) => {
                if (sortBy === "weekday") {
                    return (
                        b.avg_weekday_departures -
                        a.avg_weekday_departures
                    );
                }

                if (sortBy === "weekend") {
                    return (
                        b.avg_weekend_departures -
                        a.avg_weekend_departures
                    );
                }

                return (
                    Math.abs(getDifference(b)) -
                    Math.abs(getDifference(a))
                );
            });
    }, [analysis, search, sortBy]);

    if (error) {
        return (
            <AppShell>
                <div className="p-8 text-sm text-red-400">
                    Unable to load weekday and weekend comparison data.
                </div>
            </AppShell>
        );
    }

    if (!dataset || !analysis) {
        return (
            <AppShell>
                <div className="p-8 text-sm text-[#94A3B8]">
                    Loading day comparison analytics...
                </div>
            </AppShell>
        );
    }

    const weekdayShare =
        analysis.averageWeekdayDepartures +
            analysis.averageWeekendDepartures >
        0
            ? (analysis.averageWeekdayDepartures /
                  (analysis.averageWeekdayDepartures +
                      analysis.averageWeekendDepartures)) *
              100
            : 0;

    const weekendShare = 100 - weekdayShare;

    return (
        <AppShell>
            <section className="mx-auto w-full max-w-[1600px] space-y-6 sm:space-y-8">

                {/* Page heading */}
                <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#38BDF8]">
                        Analytics / Day Comparison
                    </p>

                    <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl">
                                Weekday vs Weekend
                            </h1>

                            <p className="mt-2 max-w-3xl text-sm leading-6 text-[#94A3B8]">
                                Compare scheduled public transport
                                frequency across weekdays and weekends.
                                Explore route-level differences,
                                service distribution and daily
                                operating patterns.
                            </p>
                        </div>

                        <div className="flex w-fit items-center gap-2 rounded-lg border border-white/10 bg-[#172A43] px-3 py-2 text-xs text-[#CBD5E1]">
                            <CalendarDays
                                size={15}
                                className="text-[#38BDF8]"
                            />
                            {dataset.metadata.weekday_dates} weekdays
                            <span className="text-[#475569]">/</span>
                            {dataset.metadata.weekend_dates} weekend days
                        </div>
                    </div>
                </div>

                {/* KPI cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#94A3B8]">
                                Routes analysed
                            </p>

                            <div className="rounded-lg bg-[#38BDF8]/10 p-2">
                                <BusIcon />
                            </div>
                        </div>

                        <p className="mt-4 text-3xl font-bold text-[#F8FAFC]">
                            {dataset.data.length}
                        </p>

                        <p className="mt-2 text-xs text-[#64748B]">
                            Routes in comparison dataset
                        </p>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#94A3B8]">
                                Weekday departures
                            </p>

                            <div className="rounded-lg bg-[#38BDF8]/10 p-2">
                                <TrendingUp
                                    size={18}
                                    className="text-[#7DD3FC]"
                                />
                            </div>
                        </div>

                        <p className="mt-4 text-3xl font-bold text-[#F8FAFC]">
                            {formatInteger(
                                analysis.totalWeekdayDepartures
                            )}
                        </p>

                        <p className="mt-2 text-xs text-[#64748B]">
                            Across {dataset.metadata.weekday_dates} weekdays
                        </p>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#94A3B8]">
                                Weekend departures
                            </p>

                            <div className="rounded-lg bg-[#A78BFA]/10 p-2">
                                <Activity
                                    size={18}
                                    className="text-[#A78BFA]"
                                />
                            </div>
                        </div>

                        <p className="mt-4 text-3xl font-bold text-[#F8FAFC]">
                            {formatInteger(
                                analysis.totalWeekendDepartures
                            )}
                        </p>

                        <p className="mt-2 text-xs text-[#64748B]">
                            Across {dataset.metadata.weekend_dates} weekend days
                        </p>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-[#94A3B8]">
                                Weekday-dominant routes
                            </p>

                            <div className="rounded-lg bg-[#F59E0B]/10 p-2">
                                <Users
                                    size={18}
                                    className="text-[#FBBF24]"
                                />
                            </div>
                        </div>

                        <p className="mt-4 text-3xl font-bold text-[#F8FAFC]">
                            {analysis.weekdayHigher.length}
                            <span className="ml-2 text-base font-medium text-[#64748B]">
                                / {dataset.data.length}
                            </span>
                        </p>

                        <p className="mt-2 text-xs text-[#64748B]">
                            Routes with higher average weekday service
                        </p>
                    </div>
                </div>

                {/* Main comparison chart */}
                <div className="[&>*]:h-full">
                    <DayComparisonChart />
                </div>

                {/* Additional comparison visualisations */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <GroupedComparisonChart routes={chartRoutes} />
                    <RouteComparisonScatter routes={analysis.routes} />
                </div>

                {/* Overall comparison */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            <BarChart3
                                size={19}
                                className="text-[#38BDF8]"
                            />

                            <div>
                                <h2 className="font-semibold text-[#F8FAFC]">
                                    Average Daily Service
                                </h2>

                                <p className="mt-1 text-xs text-[#94A3B8]">
                                    Combined average departures per route
                                </p>
                            </div>
                        </div>

                        <div className="mt-7 grid grid-cols-2 gap-4">
                            <div className="rounded-lg bg-[#101B2D]/70 p-4">
                                <p className="text-xs text-[#94A3B8]">
                                    Weekday average
                                </p>

                                <p className="mt-2 text-2xl font-bold text-[#7DD3FC]">
                                    {formatNumber(
                                        analysis.averageWeekdayDepartures
                                    )}
                                </p>

                                <p className="mt-1 text-[10px] text-[#64748B]">
                                    Departures / route / day
                                </p>
                            </div>

                            <div className="rounded-lg bg-[#101B2D]/70 p-4">
                                <p className="text-xs text-[#94A3B8]">
                                    Weekend average
                                </p>

                                <p className="mt-2 text-2xl font-bold text-[#A78BFA]">
                                    {formatNumber(
                                        analysis.averageWeekendDepartures
                                    )}
                                </p>

                                <p className="mt-1 text-[10px] text-[#64748B]">
                                    Departures / route / day
                                </p>
                            </div>
                        </div>

                        <div className="mt-6">
                            <div className="mb-2 flex justify-between text-xs">
                                <span className="text-[#7DD3FC]">
                                    Weekday {weekdayShare.toFixed(1)}%
                                </span>

                                <span className="text-[#A78BFA]">
                                    Weekend {weekendShare.toFixed(1)}%
                                </span>
                            </div>

                            <div className="flex h-3 overflow-hidden rounded-full bg-[#101B2D]">
                                <div
                                    className="h-full bg-[#7DD3FC]"
                                    style={{
                                        width: `${weekdayShare}%`,
                                    }}
                                />

                                <div
                                    className="h-full bg-[#A78BFA]"
                                    style={{
                                        width: `${weekendShare}%`,
                                    }}
                                />
                            </div>
                        </div>

                        <p className="mt-5 text-xs leading-5 text-[#94A3B8]">
                            These averages sum the average daily
                            scheduled departures across all routes in
                            the comparison dataset. They are not
                            passenger counts or network-wide unique
                            trip counts.
                        </p>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            <Activity
                                size={19}
                                className="text-[#A78BFA]"
                            />

                            <div>
                                <h2 className="font-semibold text-[#F8FAFC]">
                                    Service Distribution
                                </h2>

                                <p className="mt-1 text-xs text-[#94A3B8]">
                                    Routes grouped by their stronger service day
                                </p>
                            </div>
                        </div>

                        <div className="mt-7 space-y-6">
                            <div>
                                <div className="mb-2 flex justify-between">
                                    <span className="text-sm text-[#CBD5E1]">
                                        More weekday service
                                    </span>

                                    <span className="text-sm font-semibold text-[#7DD3FC]">
                                        {analysis.weekdayHigher.length}
                                    </span>
                                </div>

                                <div className="h-3 overflow-hidden rounded-full bg-[#101B2D]">
                                    <div
                                        className="h-full rounded-full bg-[#7DD3FC]"
                                        style={{
                                            width: `${
                                                (analysis.weekdayHigher.length /
                                                    dataset.data.length) *
                                                100
                                            }%`,
                                        }}
                                    />
                                </div>
                            </div>

                            <div>
                                <div className="mb-2 flex justify-between">
                                    <span className="text-sm text-[#CBD5E1]">
                                        More weekend service
                                    </span>

                                    <span className="text-sm font-semibold text-[#A78BFA]">
                                        {analysis.weekendHigher.length}
                                    </span>
                                </div>

                                <div className="h-3 overflow-hidden rounded-full bg-[#101B2D]">
                                    <div
                                        className="h-full rounded-full bg-[#A78BFA]"
                                        style={{
                                            width: `${
                                                (analysis.weekendHigher.length /
                                                    dataset.data.length) *
                                                100
                                            }%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 rounded-lg border border-white/5 bg-[#101B2D]/60 p-4">
                            <p className="text-xs leading-5 text-[#94A3B8]">
                                {analysis.weekdayHigher.length} routes
                                operate more frequently on weekdays,
                                while {analysis.weekendHigher.length} routes
                                have a higher average daily departure
                                count on weekends.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Top route rankings */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    <RankingCard
                        title="Top Weekday Routes"
                        description="Highest average scheduled departures per weekday"
                        routes={weekdayRanking}
                        type="weekday"
                    />

                    <RankingCard
                        title="Top Weekend Routes"
                        description="Highest average scheduled departures per weekend day"
                        routes={weekendRanking}
                        type="weekend"
                    />
                </div>

                {/* Analytical insights */}
                <div className="space-y-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#38BDF8]">
                            Data Insights
                        </p>

                        <h2 className="mt-1 text-xl font-bold text-[#F8FAFC]">
                            What the comparison reveals
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                        <InsightCard
                            icon={<Trophy size={18} />}
                            label="Weekday leader"
                            color="text-[#7DD3FC]"
                            title={`Route ${analysis.weekdayLeader.route_short_name}`}
                            description={`${formatNumber(
                                analysis.weekdayLeader.avg_weekday_departures
                            )} average departures per weekday. ${analysis.weekdayLeader.route_long_name}.`}
                        />

                        <InsightCard
                            icon={<Trophy size={18} />}
                            label="Weekend leader"
                            color="text-[#A78BFA]"
                            title={`Route ${analysis.weekendLeader.route_short_name}`}
                            description={`${formatNumber(
                                analysis.weekendLeader.avg_weekend_departures
                            )} average departures per weekend day. ${analysis.weekendLeader.route_long_name}.`}
                        />

                        <InsightCard
                            icon={
                                analysis.averageDifference > 0 ? (
                                    <ArrowUpRight size={18} />
                                ) : (
                                    <ArrowDownRight size={18} />
                                )
                            }
                            label="Overall difference"
                            color={
                                analysis.averageDifference > 0
                                    ? "text-[#A78BFA]"
                                    : "text-[#7DD3FC]"
                            }
                            title={`${Math.abs(
                                analysis.averageDifference
                            ).toFixed(1)}% ${
                                analysis.averageDifference > 0
                                    ? "higher on weekends"
                                    : analysis.averageDifference < 0
                                    ? "higher on weekdays"
                                    : "difference"
                            }`}
                            description="Comparison of summed average daily departures across the analysed routes."
                        />
                    </div>
                </div>

                {/* Largest differences */}
                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                        <Activity
                            size={19}
                            className="text-[#38BDF8]"
                        />

                        <div>
                            <h2 className="font-semibold text-[#F8FAFC]">
                                Most Contrasting Routes
                            </h2>

                            <p className="mt-1 text-xs text-[#94A3B8]">
                                Routes with the largest relative differences
                                between weekday and weekend averages
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                        <div className="rounded-lg bg-[#101B2D]/70 p-4">
                            <p className="text-xs font-medium text-[#7DD3FC]">
                                Strongest weekday preference
                            </p>

                            <p className="mt-3 text-lg font-bold text-[#F8FAFC]">
                                {analysis.largestWeekdayDifference.route_short_name}
                            </p>

                            <p className="mt-1 text-xs text-[#94A3B8]">
                                {analysis.largestWeekdayDifference.route_long_name}
                            </p>

                            <p className="mt-4 text-2xl font-bold text-[#7DD3FC]">
                                {Math.abs(
                                    getDifference(
                                        analysis.largestWeekdayDifference
                                    )
                                ).toFixed(1)}%
                            </p>

                            <p className="mt-1 text-[10px] text-[#64748B]">
                                Higher weekday average relative to weekend
                            </p>
                        </div>

                        <div className="rounded-lg bg-[#101B2D]/70 p-4">
                            <p className="text-xs font-medium text-[#A78BFA]">
                                Strongest weekend preference
                            </p>

                            <p className="mt-3 text-lg font-bold text-[#F8FAFC]">
                                {analysis.largestWeekendDifference.route_short_name}
                            </p>

                            <p className="mt-1 text-xs text-[#94A3B8]">
                                {analysis.largestWeekendDifference.route_long_name}
                            </p>

                            <p className="mt-4 text-2xl font-bold text-[#A78BFA]">
                                {getDifference(
                                    analysis.largestWeekendDifference
                                ).toFixed(1)}%
                            </p>

                            <p className="mt-1 text-[10px] text-[#64748B]">
                                Higher weekend average relative to weekday
                            </p>
                        </div>
                    </div>
                </div>

                {/* Searchable route table */}
                <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                    <div className="flex flex-col gap-4 border-b border-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-semibold text-[#F8FAFC]">
                                Route Comparison Breakdown
                            </h2>

                            <p className="mt-1 text-xs text-[#94A3B8]">
                                Compare average daily scheduled departures
                                for every route
                            </p>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row">
                            <div className="relative">
                                <Search
                                    size={15}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search routes..."
                                    className="w-full rounded-lg border border-white/10 bg-[#101B2D] py-2 pl-9 pr-3 text-sm text-[#F8FAFC] outline-none placeholder:text-[#64748B] focus:border-[#38BDF8]/50 sm:w-48"
                                />
                            </div>

                            <select
                                value={sortBy}
                                onChange={(event) =>
                                    setSortBy(
                                        event.target.value as
                                            | "weekday"
                                            | "weekend"
                                            | "difference"
                                    )
                                }
                                className="rounded-lg border border-white/10 bg-[#101B2D] px-3 py-2 text-sm text-[#CBD5E1] outline-none focus:border-[#38BDF8]/50"
                            >
                                <option value="weekday">
                                    Sort: Weekday
                                </option>

                                <option value="weekend">
                                    Sort: Weekend
                                </option>

                                <option value="difference">
                                    Sort: Difference
                                </option>
                            </select>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="bg-[#101B2D]/70 text-[11px] uppercase tracking-wider text-[#64748B]">
                                <tr>
                                    <th className="px-5 py-4">Route</th>
                                    <th className="px-5 py-4 text-right">
                                        Weekday / day
                                    </th>
                                    <th className="px-5 py-4 text-right">
                                        Weekend / day
                                    </th>
                                    <th className="px-5 py-4 text-right">
                                        Difference
                                    </th>
                                    <th className="px-5 py-4 text-right">
                                        Active days
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-white/5">
                                {filteredRoutes.map((route) => {
                                    const difference =
                                        getDifference(route);

                                    return (
                                        <tr
                                            key={route.route_id}
                                            className="transition-colors hover:bg-white/[0.025]"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-[#F8FAFC]">
                                                    {route.route_short_name}
                                                </p>

                                                <p className="mt-1 max-w-[260px] truncate text-xs text-[#64748B]">
                                                    {route.route_long_name}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-right font-medium tabular-nums text-[#7DD3FC]">
                                                {formatNumber(
                                                    route.avg_weekday_departures
                                                )}
                                            </td>

                                            <td className="px-5 py-4 text-right font-medium tabular-nums text-[#A78BFA]">
                                                {formatNumber(
                                                    route.avg_weekend_departures
                                                )}
                                            </td>

                                            <td
                                                className={`px-5 py-4 text-right font-semibold tabular-nums ${
                                                    difference > 0
                                                        ? "text-[#A78BFA]"
                                                        : difference < 0
                                                        ? "text-[#7DD3FC]"
                                                        : "text-[#CBD5E1]"
                                                }`}
                                            >
                                                {difference > 0 ? "+" : ""}
                                                {difference.toFixed(1)}%
                                            </td>

                                            <td className="px-5 py-4 text-right text-[#94A3B8]">
                                                {route.total_active_days}
                                            </td>
                                        </tr>
                                    );
                                })}

                                {filteredRoutes.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-5 py-10 text-center text-sm text-[#64748B]"
                                        >
                                            No routes match your search.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="border-t border-white/5 px-5 py-3 text-xs text-[#64748B]">
                        Showing {filteredRoutes.length} of{" "}
                        {dataset.data.length} routes
                    </div>
                </div>

                {/* Methodology */}
                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                    <h2 className="font-semibold text-[#F8FAFC]">
                        Methodology & Data Notes
                    </h2>

                    <div className="mt-4 grid grid-cols-1 gap-5 text-xs leading-6 text-[#94A3B8] md:grid-cols-2">
                        <div>
                            <p className="font-semibold text-[#CBD5E1]">
                                Calculation
                            </p>

                            <p className="mt-2">
                                Average daily departures are calculated
                                separately for weekdays and weekends.
                                Calendar days with zero scheduled
                                departures are included in the averages.
                                Percentage difference is calculated
                                relative to the weekday average.
                            </p>
                        </div>

                        <div>
                            <p className="font-semibold text-[#CBD5E1]">
                                Dataset coverage
                            </p>

                            <p className="mt-2">
                                This comparison uses{" "}
                                {dataset.metadata.weekday_dates} weekdays
                                and {dataset.metadata.weekend_dates} weekend
                                days. Routes are included according to
                                the minimum active-day threshold of{" "}
                                {dataset.metadata.minimum_active_days} days.
                                Results represent scheduled service,
                                not actual vehicle movements or passenger
                                demand.
                            </p>
                        </div>
                    </div>

                    <div className="mt-5 border-t border-white/5 pt-4 text-[10px] text-[#64748B]">
                        Source: SEQ GTFS scheduled public transport data
                        {" "}·{" "}
                        Unit: {dataset.metadata.unit}
                    </div>
                </div>
            </section>
        </AppShell>
    );
}

function BusIcon() {
    return (
        <Users size={18} className="text-[#38BDF8]" />
    );
}

function RankingCard({
    title,
    description,
    routes,
    type,
}: {
    title: string;
    description: string;
    routes: RouteData[];
    type: "weekday" | "weekend";
}) {
    const isWeekday = type === "weekday";

    const maximum = Math.max(
        ...routes.map((route) =>
            isWeekday
                ? route.avg_weekday_departures
                : route.avg_weekend_departures
        ),
        1
    );

    return (
        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
            <div className="flex items-center gap-3">
                <Trophy
                    size={19}
                    className={
                        isWeekday
                            ? "text-[#7DD3FC]"
                            : "text-[#A78BFA]"
                    }
                />

                <div>
                    <h2 className="font-semibold text-[#F8FAFC]">
                        {title}
                    </h2>

                    <p className="mt-1 text-xs text-[#94A3B8]">
                        {description}
                    </p>
                </div>
            </div>

            <div className="mt-6 space-y-5">
                {routes.map((route, index) => {
                    const value = isWeekday
                        ? route.avg_weekday_departures
                        : route.avg_weekend_departures;

                    return (
                        <div key={route.route_id}>
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#101B2D] text-xs font-semibold text-[#94A3B8]">
                                        {index + 1}
                                    </span>

                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-[#F8FAFC]">
                                            {route.route_short_name}
                                        </p>

                                        <p className="truncate text-[10px] text-[#64748B]">
                                            {route.route_long_name}
                                        </p>
                                    </div>
                                </div>

                                <span
                                    className={`shrink-0 text-sm font-bold tabular-nums ${
                                        isWeekday
                                            ? "text-[#7DD3FC]"
                                            : "text-[#A78BFA]"
                                    }`}
                                >
                                    {formatNumber(value)}
                                </span>
                            </div>

                            <div className="ml-10 h-2 overflow-hidden rounded-full bg-[#101B2D]">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${
                                        isWeekday
                                            ? "bg-[#7DD3FC]"
                                            : "bg-[#A78BFA]"
                                    }`}
                                    style={{
                                        width: `${(value / maximum) * 100}%`,
                                    }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

function InsightCard({
    icon,
    label,
    color,
    title,
    description,
}: {
    icon: ReactNode;
    label: string;
    color: string;
    title: string;
    description: string;
}) {
    return (
        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
            <div className={`flex items-center gap-2 ${color}`}>
                {icon}
                <span className="text-xs font-semibold uppercase tracking-wider">
                    {label}
                </span>
            </div>

            <h3 className="mt-4 text-xl font-bold text-[#F8FAFC]">
                {title}
            </h3>

            <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                {description}
            </p>
        </div>
    );
}

/* =========================================================
   GROUPED WEEKDAY VS WEEKEND COMPARISON
   ========================================================= */

function GroupedComparisonChart({
    routes,
}: {
    routes: RouteData[];
}) {
    const maximum = Math.max(
        ...routes.flatMap((route) => [
            route.avg_weekday_departures,
            route.avg_weekend_departures,
        ]),
        1
    );

    return (
        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
            <div>
                <h2 className="font-semibold text-[#F8FAFC]">
                    Weekday vs Weekend Frequency
                </h2>

                <p className="mt-1 text-xs text-[#94A3B8]">
                    Average daily scheduled departures across the top 10 routes
                </p>
            </div>

            <div className="mt-5 flex flex-wrap gap-5">
                <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#7DD3FC]" />
                    <span className="text-xs text-[#CBD5E1]">
                        Weekday
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#A78BFA]" />
                    <span className="text-xs text-[#CBD5E1]">
                        Weekend
                    </span>
                </div>
            </div>

            <div className="mt-7 space-y-5">
                {routes.map((route) => (
                    <div key={route.route_id}>
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="text-xs font-semibold text-[#F8FAFC]">
                                {route.route_short_name}
                            </span>

                            <span className="text-[10px] tabular-nums text-[#94A3B8]">
                                {formatNumber(route.avg_weekday_departures)}
                                {" / "}
                                {formatNumber(route.avg_weekend_departures)}
                            </span>
                        </div>

                        <div className="space-y-1.5">
                            <div className="h-2 overflow-hidden rounded-full bg-[#101B2D]">
                                <div
                                    className="h-full rounded-full bg-[#7DD3FC] transition-all duration-500"
                                    style={{
                                        width: `${
                                            (route.avg_weekday_departures /
                                                maximum) *
                                            100
                                        }%`,
                                    }}
                                    title={`Weekday: ${formatNumber(route.avg_weekday_departures)} departures per day`}
                                />
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-[#101B2D]">
                                <div
                                    className="h-full rounded-full bg-[#A78BFA] transition-all duration-500"
                                    style={{
                                        width: `${
                                            (route.avg_weekend_departures /
                                                maximum) *
                                            100
                                        }%`,
                                    }}
                                    title={`Weekend: ${formatNumber(route.avg_weekend_departures)} departures per day`}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-6 border-t border-white/5 pt-4">
                <p className="text-[10px] leading-5 text-[#64748B]">
                    Each pair of bars uses the same scale, allowing
                    direct comparison of average daily scheduled
                    departures between weekdays and weekends.
                </p>
            </div>
        </div>
    );
}

/* =========================================================
   ROUTE SERVICE RELATIONSHIP SCATTER PLOT
   ========================================================= */


function RouteComparisonScatter({
    routes,
}: {
    routes: RouteData[];
}) {
    const width = 640;
    const height = 360;

    const paddingLeft = 65;
    const paddingRight = 25;
    const paddingTop = 25;
    const paddingBottom = 55;

    const plotWidth = width - paddingLeft - paddingRight;
    const plotHeight = height - paddingTop - paddingBottom;

    const maximum = Math.max(
        ...routes.flatMap((route) => [
            route.avg_weekday_departures,
            route.avg_weekend_departures,
        ]),
        1
    );

    const axisMaximum = Math.ceil(maximum / 50) * 50;

    const getX = (value: number) =>
        paddingLeft + (value / axisMaximum) * plotWidth;

    const getY = (value: number) =>
        paddingTop +
        plotHeight -
        (value / axisMaximum) * plotHeight;

    const ticks = Array.from(
        { length: 5 },
        (_, index) => (axisMaximum / 4) * index
    );

    return (
        <div className="flex h-full min-h-0 flex-col rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
            <div className="shrink-0">
                <h2 className="font-semibold text-[#F8FAFC]">
                    Route Service Relationship
                </h2>

                <p className="mt-1 text-xs text-[#94A3B8]">
                    Weekday and weekend average departures for each route
                </p>
            </div>

            <div className="mt-5 flex shrink-0 flex-wrap gap-5">
                <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#38BDF8]" />
                    <span className="text-xs text-[#CBD5E1]">
                        Each dot represents one route
                    </span>
                </div>
            </div>

            <div className="mt-4 flex min-h-[360px] min-w-0 flex-1 items-center">
                <svg
                    viewBox={`0 0 ${width} ${height}`}
                    className="h-full w-full"
                    preserveAspectRatio="xMidYMid meet"
                    role="img"
                    aria-label="Scatter plot comparing weekday and weekend average scheduled departures for each route"
                >
                    {ticks.map((tick) => (
                        <g key={tick}>
                            <line
                                x1={paddingLeft}
                                y1={getY(tick)}
                                x2={width - paddingRight}
                                y2={getY(tick)}
                                stroke="#334155"
                                strokeDasharray="4 5"
                            />

                            <line
                                x1={getX(tick)}
                                y1={paddingTop}
                                x2={getX(tick)}
                                y2={paddingTop + plotHeight}
                                stroke="#334155"
                                strokeDasharray="4 5"
                            />

                            <text
                                x={paddingLeft - 10}
                                y={getY(tick) + 4}
                                textAnchor="end"
                                fill="#94A3B8"
                                fontSize="10"
                            >
                                {formatNumber(tick)}
                            </text>

                            <text
                                x={getX(tick)}
                                y={height - paddingBottom + 20}
                                textAnchor="middle"
                                fill="#94A3B8"
                                fontSize="10"
                            >
                                {formatNumber(tick)}
                            </text>
                        </g>
                    ))}

                    <line
                        x1={getX(0)}
                        y1={getY(0)}
                        x2={getX(axisMaximum)}
                        y2={getY(axisMaximum)}
                        stroke="#FBBF24"
                        strokeWidth="1.5"
                        strokeDasharray="6 5"
                        opacity="0.85"
                    />

                    {routes.map((route) => (
                        <circle
                            key={route.route_id}
                            cx={getX(route.avg_weekday_departures)}
                            cy={getY(route.avg_weekend_departures)}
                            r="6"
                            fill={
                                route.avg_weekend_departures >
                                route.avg_weekday_departures
                                    ? "#A78BFA"
                                    : "#38BDF8"
                            }
                            stroke="#172A43"
                            strokeWidth="2"
                            opacity="0.9"
                        >
                            <title>
                                {route.route_short_name} —{" "}
                                {route.route_long_name}
                                {"\n"}
                                Weekday:{" "}
                                {formatNumber(route.avg_weekday_departures)}
                                {"\n"}
                                Weekend:{" "}
                                {formatNumber(route.avg_weekend_departures)}
                            </title>
                        </circle>
                    ))}

                    <text
                        x={paddingLeft + plotWidth / 2}
                        y={height - 8}
                        textAnchor="middle"
                        fill="#CBD5E1"
                        fontSize="11"
                    >
                        Average weekday departures / day
                    </text>

                    <text
                        transform={`translate(16 ${paddingTop + plotHeight / 2}) rotate(-90)`}
                        textAnchor="middle"
                        fill="#CBD5E1"
                        fontSize="11"
                    >
                        Average weekend departures / day
                    </text>
                </svg>
            </div>

            <div className="mt-4 flex shrink-0 flex-wrap gap-x-5 gap-y-2 text-[10px] text-[#94A3B8]">
                <span>
                    <span className="text-[#FBBF24]">- - -</span>
                    {" "}Equal service
                </span>

                <span>
                    <span className="text-[#38BDF8]">●</span>
                    {" "}Weekday higher
                </span>

                <span>
                    <span className="text-[#A78BFA]">●</span>
                    {" "}Weekend higher
                </span>
            </div>

            <p className="mt-4 shrink-0 border-t border-white/5 pt-4 text-[10px] leading-5 text-[#64748B]">
                Routes above the diagonal have higher average weekend
                service. Routes below it have higher average weekday
                service. Points closer to the diagonal have more
                balanced scheduled frequency.
            </p>
        </div>
    );
}

