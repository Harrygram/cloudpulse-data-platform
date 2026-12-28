
"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/dashboard/app-shell";
import { RouteFrequencyChart } from "@/components/dashboard/charts/route-frequency-chart";
import {
    Activity,
    ArrowUpRight,
    BarChart3,
    BusFront,
    CalendarDays,
    TrendingUp,
    Trophy,
    } from "lucide-react";

    type RouteData = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    active_operating_days: number;
    avg_daily_departures: number;
    total_scheduled_departures: number;
    };

    type RouteResponse = {
    metadata: {
        minimum_active_days: number;
        routes_displayed: number;
    };
    data: RouteData[];
    };

    const formatNumber = (value: number) =>
    value.toLocaleString("en-AU", {
        maximumFractionDigits: 2,
    });

    const frequencyTiers = [
    {
        label: "High frequency",
        description: "200+ departures per active day",
        min: 200,
        max: Infinity,
        color: "#38BDF8",
    },
    {
        label: "Medium frequency",
        description: "150–199.99 departures per active day",
        min: 150,
        max: 200,
        color: "#818CF8",
    },
    {
        label: "Lower frequency",
        description: "Below 150 departures per active day",
        min: 0,
        max: 150,
        color: "#0D9488",
    },
    ];

    export default function RouteAnalyticsPage() {
    const [dataset, setDataset] = useState<RouteResponse | null>(null);
    const [error, setError] = useState(false);

    useEffect(() => {
        fetch("/data/route_frequency.json")
        .then((response) => {
            if (!response.ok) {
            throw new Error("Unable to load route frequency data");
            }
            return response.json();
        })
        .then((result: RouteResponse) => setDataset(result))
        .catch(() => setError(true));
    }, []);

    const analysis = useMemo(() => {
        if (!dataset) return null;

        const routes = dataset.data;

        const totalDepartures = routes.reduce(
        (sum, route) => sum + route.total_scheduled_departures,
        0
        );

        const averageActiveDays =
        routes.reduce(
            (sum, route) => sum + route.active_operating_days,
            0
        ) / routes.length;

        const tiers = frequencyTiers.map((tier) => {
        const matchingRoutes = routes.filter(
            (route) =>
            route.avg_daily_departures >= tier.min &&
            route.avg_daily_departures < tier.max
        );

        return {
            ...tier,
            count: matchingRoutes.length,
            percentage: (matchingRoutes.length / routes.length) * 100,
        };
        });

        return {
        totalDepartures,
        averageActiveDays,
        topRoute: routes[0],
        tiers,
        };
    }, [dataset]);

    const metrics = [
        {
        label: "Routes analysed",
        value: dataset ? String(dataset.data.length) : "—",
        detail: "Top-ranked routes",
        icon: BusFront,
        },
        {
        label: "Leading route",
        value: dataset
            ? formatNumber(dataset.data[0].avg_daily_departures)
            : "—",
        detail: "Average departures per day",
        icon: Trophy,
        },
        {
        label: "Average active days",
        value: analysis
            ? formatNumber(analysis.averageActiveDays)
            : "—",
        detail: "Across displayed routes",
        icon: CalendarDays,
        },
        {
        label: "High-frequency routes",
        value: analysis
            ? String(analysis.tiers[0].count)
            : "—",
        detail: "200+ departures per day",
        icon: TrendingUp,
        },
    ];

    return (
        <AppShell>
        <section className="mx-auto w-full max-w-[1600px] space-y-6 sm:space-y-8">

            {/* Page heading */}
            <div>
            <p className="text-xs font-medium tracking-wider text-primary sm:text-sm">
                ANALYTICS / ROUTE ANALYTICS
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Route Analytics
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                Explore scheduled service frequency across the highest-ranked
                South East Queensland routes. Compare average daily departures,
                examine frequency tiers and identify the routes providing the
                most scheduled services.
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
                    <p className="mt-1 truncate text-xl font-bold text-foreground sm:text-2xl">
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

            {/* Route frequency chart */}
            <div className="h-[480px] min-w-0 sm:h-[540px] [&>*]:h-full">
            <RouteFrequencyChart />
            </div>

            {/* Frequency distribution */}
            <div className="space-y-4">
            <div>
                <h2 className="text-lg font-semibold text-foreground">
                Route Frequency Distribution
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                Grouping the displayed routes by their average scheduled
                departures per active operating day.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                {analysis?.tiers.map((tier) => (
                <div
                    key={tier.label}
                    className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6"
                >
                    <div className="flex items-center justify-between gap-3">
                    <div>
                        <p className="text-sm font-semibold text-foreground">
                        {tier.label}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                        {tier.description}
                        </p>
                    </div>

                    <span
                        className="text-2xl font-bold tabular-nums"
                        style={{ color: tier.color }}
                    >
                        {tier.count}
                    </span>
                    </div>

                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#0B1729]">
                    <div
                        className="h-full rounded-full transition-all"
                        style={{
                        width: `${tier.percentage}%`,
                        backgroundColor: tier.color,
                        }}
                    />
                    </div>

                    <p className="mt-2 text-xs text-muted-foreground">
                    {formatNumber(tier.percentage)}% of displayed routes
                    </p>
                </div>
                ))}
            </div>
            </div>

            {/* Top route insight */}
            {analysis && (
            <div className="rounded-xl border border-sky-400/15 bg-[#172A43] p-5 sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                    <Trophy size={19} className="text-sky-400" />
                    <h2 className="text-sm font-semibold text-foreground">
                    Leading Route
                    </h2>
                </div>

                <span className="rounded-full bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-300">
                    Rank #1
                </span>
                </div>

                <div className="mt-5 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div className="min-w-0">
                    <p className="text-3xl font-bold text-foreground">
                    {analysis.topRoute.route_short_name}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                    {analysis.topRoute.route_long_name}
                    </p>
                    <p className="mt-3 text-xs text-muted-foreground">
                    Route ID: {analysis.topRoute.route_id}
                    </p>
                </div>

                <div className="sm:text-right">
                    <p className="text-2xl font-bold tabular-nums text-sky-300 sm:text-3xl">
                    {formatNumber(analysis.topRoute.avg_daily_departures)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                    Average scheduled departures per active day
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                    {formatNumber(
                        analysis.topRoute.total_scheduled_departures
                    )}{" "}
                    total scheduled departures
                    </p>
                </div>
                </div>
            </div>
            )}

            {/* Route ranking table */}
            <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                <h2 className="text-lg font-semibold text-foreground">
                    Route Frequency Rankings
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Detailed breakdown of the 20 highest-ranked routes.
                </p>
                </div>

                <span className="text-xs text-muted-foreground">
                Ranked by average daily departures
                </span>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                {error ? (
                <p className="p-6 text-sm text-muted-foreground">
                    Unable to load route ranking data.
                </p>
                ) : !dataset ? (
                <p className="p-6 text-sm text-muted-foreground">
                    Loading route rankings...
                </p>
                ) : (
                <>
                    <div className="overflow-x-auto">
                    <table className="w-full min-w-[760px] text-left text-sm">
                        <thead className="border-b border-white/5 bg-[#0B1729]/50 text-xs text-muted-foreground">
                        <tr>
                            <th className="px-5 py-4 font-medium">Rank</th>
                            <th className="px-5 py-4 font-medium">Route</th>
                            <th className="px-5 py-4 font-medium">Route name</th>
                            <th className="px-5 py-4 text-right font-medium">
                            Active days
                            </th>
                            <th className="px-5 py-4 text-right font-medium">
                            Avg. daily
                            </th>
                            <th className="px-5 py-4 text-right font-medium">
                            Total departures
                            </th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-white/5">
                        {dataset.data.map((route, index) => (
                            <tr
                            key={route.route_id}
                            className="transition-colors hover:bg-white/[0.025]"
                            >
                            <td className="px-5 py-4 tabular-nums text-muted-foreground">
                                {String(index + 1).padStart(2, "0")}
                            </td>

                            <td className="px-5 py-4">
                                <span className="font-semibold text-foreground">
                                {route.route_short_name}
                                </span>
                            </td>

                            <td className="max-w-[280px] px-5 py-4">
                                <p className="truncate text-muted-foreground">
                                {route.route_long_name}
                                </p>
                                <p className="mt-1 text-[10px] text-muted-foreground/60">
                                ID: {route.route_id}
                                </p>
                            </td>

                            <td className="px-5 py-4 text-right tabular-nums text-muted-foreground">
                                {route.active_operating_days}
                            </td>

                            <td className="px-5 py-4 text-right font-medium tabular-nums text-sky-300">
                                {formatNumber(route.avg_daily_departures)}
                            </td>

                            <td className="px-5 py-4 text-right tabular-nums text-foreground">
                                {formatNumber(route.total_scheduled_departures)}
                            </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                    </div>

                    <div className="border-t border-white/5 px-5 py-3">
                    <p className="text-xs text-muted-foreground">
                        Showing {dataset.data.length} routes with at least{" "}
                        {dataset.metadata.minimum_active_days} active operating
                        days. This is a top-route dataset, not a complete
                        network-wide ranking.
                    </p>
                    </div>
                </>
                )}
            </div>
            </div>

            {/* Methodology */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                <div className="flex items-center gap-2">
                <BarChart3 size={18} className="text-sky-400" />
                <h2 className="text-sm font-semibold text-foreground">
                    Understanding route frequency
                </h2>
                </div>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Average daily departures represent the total scheduled
                departures divided by the number of active operating days
                for each route. This allows routes to be compared using
                their operating-day frequency.
                </p>
            </div>

            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                <div className="flex items-center gap-2">
                <CalendarDays size={18} className="text-cyan-400" />
                <h2 className="text-sm font-semibold text-foreground">
                    Data coverage
                </h2>
                </div>

                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                The ranking includes routes with at least{" "}
                {dataset?.metadata.minimum_active_days ?? 30} active
                operating days. Only the 20 routes supplied by the
                current frequency dataset are included in this analysis.
                </p>
            </div>
            </div>

            {/* Data source */}
            <p className="border-t border-border/60 pt-4 text-[11px] leading-5 text-muted-foreground sm:text-xs">
            Source: Translink SEQ scheduled GTFS feed. Coverage: 26 November
            2026 to 25 January 2027. Figures represent scheduled departures,
            not actual passenger demand or real-time arrivals.
            </p>

        </section>
        </AppShell>
    );
}
