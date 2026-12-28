
"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/dashboard/app-shell";

import { RouteCoverageChart } from "@/components/dashboard/charts/route-coverage-chart";

import {
    Activity,
    Bus,
    ChartColumnIncreasing,
    GitBranch,
    MapPin,
    Network,
    Search,
    Share2,
    TrendingUp,
} from "lucide-react";

import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

type StopData = {
    stop_id: string;
    stop_name: string;
    scheduled_stop_visit_count: number;
    distinct_route_count: number;
    distinct_trip_count: number;
};

type RouteDistribution = {
    distinct_route_count: number;
    stop_count: number;
};

type RouteStopCoverage = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    distinct_stop_count: number;
};

type StopCoverageResponse = {
    metadata: {
        title: string;
        description: string;
        total_ordinary_stops: number;
        charts: string[];
    };
    top_scheduled_visits: StopData[];
    top_route_coverage: StopData[];
    route_distribution: RouteDistribution[];
    route_stop_coverage: RouteStopCoverage[];
};

const formatNumber = (value: number) =>
    value.toLocaleString("en-AU");

const formatDecimal = (value: number) =>
    value.toLocaleString("en-AU", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const formatPercentage = (value: number) =>
    `${value.toFixed(1)}%`;

const DISTRIBUTION_COLORS = [
    "#38BDF8",
    "#3B82F6",
    "#6366F1",
    "#818CF8",
    "#0EA5E9",
];

function DistributionTooltip({ active, payload }: any) {
    if (!active || !payload?.length) return null;

    const item = payload[0].payload as RouteDistribution;

    return (
        <div className="rounded-xl border border-white/10 bg-[#0B1729] p-4 shadow-xl">
            <p className="text-xs text-slate-400">
                Stop connectivity
            </p>

            <p className="mt-1 text-lg font-bold text-white">
                {item.distinct_route_count}{" "}
                {item.distinct_route_count === 1 ? "route" : "routes"}
            </p>

            <p className="mt-1 text-sm text-sky-300">
                {formatNumber(item.stop_count)} stops
            </p>
        </div>
    );
}

export default function StopCoveragePage() {
    const [response, setResponse] =
        useState<StopCoverageResponse | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [search, setSearch] = useState("");

    useEffect(() => {
        let cancelled = false;

        async function loadData() {
            try {
                const res = await fetch("/data/stop_coverage.json");

                if (!res.ok) {
                    throw new Error("Unable to load stop coverage data");
                }

                const data: StopCoverageResponse = await res.json();

                if (!cancelled) {
                    setResponse(data);
                }
            } catch (err) {
                console.error(err);

                if (!cancelled) {
                    setError(true);
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        loadData();

        return () => {
            cancelled = true;
        };
    }, []);

    const analysis = useMemo(() => {
        if (!response) return null;

        const distribution = response.route_distribution ?? [];

        const totalStops = distribution.reduce(
            (sum, item) => sum + item.stop_count,
            0
        );

        const singleRouteStops =
            distribution.find(
                (item) => item.distinct_route_count === 1
            )?.stop_count ?? 0;

        const multiRouteStops = totalStops - singleRouteStops;

        const totalRouteConnections = distribution.reduce(
            (sum, item) =>
                sum +
                item.distinct_route_count * item.stop_count,
            0
        );

        const averageRoutesPerStop =
            totalStops > 0
                ? totalRouteConnections / totalStops
                : 0;

        const singleRoutePercentage =
            totalStops > 0
                ? (singleRouteStops / totalStops) * 100
                : 0;

        const multiRoutePercentage =
            totalStops > 0
                ? (multiRouteStops / totalStops) * 100
                : 0;

        const highestConnectivity = [...distribution].sort(
            (a, b) =>
                b.distinct_route_count - a.distinct_route_count
        )[0] ?? null;

        const mostCommonConnectivity = [...distribution].sort(
            (a, b) => b.stop_count - a.stop_count
        )[0] ?? null;

        const connectedStops = [
            ...(response.top_route_coverage ?? []),
        ].sort(
            (a, b) =>
                b.distinct_route_count - a.distinct_route_count ||
                b.distinct_trip_count - a.distinct_trip_count
        );

        const routeReach = [
            ...(response.route_stop_coverage ?? []),
        ].sort(
            (a, b) =>
                b.distinct_stop_count - a.distinct_stop_count
        );

        const highestConnectedStop = connectedStops[0] ?? null;
        const highestRouteReach = routeReach[0] ?? null;

        const commonConnectivityPercentage =
            totalStops > 0 && mostCommonConnectivity
                ? (mostCommonConnectivity.stop_count / totalStops) * 100
                : 0;

        return {
            totalStops,
            singleRouteStops,
            multiRouteStops,
            averageRoutesPerStop,
            singleRoutePercentage,
            multiRoutePercentage,
            highestConnectivity,
            mostCommonConnectivity,
            commonConnectivityPercentage,
            connectedStops,
            highestConnectedStop,
            highestRouteReach,
            routeReach,
        };
    }, [response]);

    const filteredRoutes = useMemo(() => {
        if (!analysis) return [];

        const term = search.trim().toLowerCase();

        if (!term) return analysis.routeReach;

        return analysis.routeReach.filter(
            (route) =>
                route.route_short_name.toLowerCase().includes(term) ||
                route.route_long_name.toLowerCase().includes(term) ||
                route.route_id.toLowerCase().includes(term)
        );
    }, [analysis, search]);

    const metrics = analysis
        ? [
              {
                  label: "Ordinary stops",
                  value: formatNumber(analysis.totalStops),
                  detail: "GTFS location type 0",
                  icon: MapPin,
                  color: "text-sky-400",
                  background: "bg-sky-400/10",
              },
              {
                  label: "Average routes per stop",
                  value: formatDecimal(analysis.averageRoutesPerStop),
                  detail: "Network-wide average",
                  icon: Network,
                  color: "text-indigo-400",
                  background: "bg-indigo-400/10",
              },
              {
                  label: "Single-route stops",
                  value: formatNumber(analysis.singleRouteStops),
                  detail: `${formatPercentage(analysis.singleRoutePercentage)} of stops`,
                  icon: GitBranch,
                  color: "text-amber-400",
                  background: "bg-amber-400/10",
              },
              {
                  label: "Multi-route stops",
                  value: formatNumber(analysis.multiRouteStops),
                  detail: `${formatPercentage(analysis.multiRoutePercentage)} of stops`,
                  icon: Share2,
                  color: "text-emerald-400",
                  background: "bg-emerald-400/10",
              },
          ]
        : [];

    if (loading) {
        return (
            <AppShell>
                <div className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">
                    Loading stop coverage analytics...
                </div>
            </AppShell>
        );
    }

    if (error || !response || !analysis) {
        return (
            <AppShell>
                <div className="rounded-xl border border-red-400/20 bg-[#172A43] p-6">
                    <p className="font-semibold text-red-400">
                        Unable to load Stop Coverage
                    </p>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Check that stop_coverage.json is available in
                        the public data directory.
                    </p>
                </div>
            </AppShell>
        );
    }

    return (
        <AppShell>
            <section className="mx-auto w-full max-w-[1600px] space-y-6 sm:space-y-8">

                {/* Page heading */}
                <div>
                    <p className="text-xs font-medium tracking-wider text-primary sm:text-sm">
                        ANALYTICS / STOP COVERAGE
                    </p>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Stop Coverage
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                        Explore how ordinary stops connect to the South
                        East Queensland scheduled transport network.
                        Analyse route connectivity, stop coverage,
                        network distribution and the reach of individual
                        routes.
                    </p>
                </div>

                {/* Network KPI cards */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
                    {metrics.map((metric) => {
                        const Icon = metric.icon;

                        return (
                            <div
                                key={metric.label}
                                className="flex min-w-0 items-center gap-3 rounded-xl border border-white/5 bg-[#172A43] p-4 sm:gap-4 sm:p-5"
                            >
                                <div
                                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl sm:size-11 ${metric.background} ${metric.color}`}
                                >
                                    <Icon size={20} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-muted-foreground">
                                        {metric.label}
                                    </p>

                                    <p className="mt-1 break-words text-xl font-bold text-foreground sm:text-2xl">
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

                {/* Network connectivity overview */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            Network Connectivity Overview
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Understand how individual stops connect to
                            the wider scheduled transport network.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">

                        {/* Single-route stops */}
                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <GitBranch
                                        size={18}
                                        className="text-amber-400"
                                    />

                                    <h3 className="text-sm font-semibold text-foreground">
                                        Single-route coverage
                                    </h3>
                                </div>

                                <span className="text-xs text-amber-400">
                                    {formatPercentage(analysis.singleRoutePercentage)}
                                </span>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-foreground">
                                {formatNumber(analysis.singleRouteStops)}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Stops served by exactly one distinct route.
                            </p>

                            <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#0B1729]">
                                <div
                                    className="h-full rounded-full bg-amber-400"
                                    style={{
                                        width: `${analysis.singleRoutePercentage}%`,
                                    }}
                                />
                            </div>
                        </div>

                        {/* Multi-route stops */}
                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Share2
                                        size={18}
                                        className="text-emerald-400"
                                    />

                                    <h3 className="text-sm font-semibold text-foreground">
                                        Multi-route coverage
                                    </h3>
                                </div>

                                <span className="text-xs text-emerald-400">
                                    {formatPercentage(analysis.multiRoutePercentage)}
                                </span>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-foreground">
                                {formatNumber(analysis.multiRouteStops)}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Stops served by more than one distinct route.
                            </p>

                            <div className="mt-5 h-2 overflow-hidden rounded-full bg-[#0B1729]">
                                <div
                                    className="h-full rounded-full bg-emerald-400"
                                    style={{
                                        width: `${analysis.multiRoutePercentage}%`,
                                    }}
                                />
                            </div>
                        </div>

                        {/* Highest connectivity */}
                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                            <div className="flex items-center gap-2">
                                <Network
                                    size={18}
                                    className="text-sky-400"
                                />

                                <h3 className="text-sm font-semibold text-foreground">
                                    Highest connectivity
                                </h3>
                            </div>

                            <p className="mt-5 text-3xl font-bold text-sky-300">
                                {analysis.highestConnectivity?.distinct_route_count ?? 0}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Maximum distinct routes serving one stop.
                            </p>

                            <p className="mt-4 border-t border-white/5 pt-3 text-sm font-medium leading-5 text-foreground">
                                {analysis.highestConnectedStop?.stop_name ?? "No stop data available"}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Connectivity distribution */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            Stop Connectivity Distribution
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            See how many ordinary stops are served by
                            different numbers of distinct routes.
                        </p>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-4 sm:p-6">
                        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
                            <div>
                                <h3 className="text-sm font-semibold text-foreground">
                                    Stops by number of routes
                                </h3>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Each bar represents the number of stops
                                    connected to a given number of routes.
                                </p>
                            </div>

                            <div className="rounded-lg bg-[#203A59] px-3 py-2">
                                <p className="text-[10px] text-muted-foreground">
                                    Connectivity groups
                                </p>

                                <p className="text-lg font-bold text-sky-300">
                                    {response.route_distribution.length}
                                </p>
                            </div>
                        </div>

                        <div className="h-[300px] w-full sm:h-[360px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart
                                    data={response.route_distribution}
                                    margin={{
                                        top: 10,
                                        right: 12,
                                        left: 0,
                                        bottom: 8,
                                    }}
                                >
                                    <CartesianGrid
                                        stroke="#334155"
                                        strokeDasharray="3 3"
                                        vertical={false}
                                    />

                                    <XAxis
                                        dataKey="distinct_route_count"
                                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                                        tickLine={false}
                                        axisLine={{ stroke: "#475569" }}
                                        label={{
                                            value: "Distinct routes per stop",
                                            position: "insideBottom",
                                            offset: -2,
                                            fill: "#94A3B8",
                                            fontSize: 11,
                                        }}
                                    />

                                    <YAxis
                                        tick={{ fill: "#94A3B8", fontSize: 10 }}
                                        tickLine={false}
                                        axisLine={false}
                                        width={55}
                                        tickFormatter={(value) =>
                                            Number(value).toLocaleString("en-AU")
                                        }
                                    />

                                    <Tooltip
                                        content={<DistributionTooltip />}
                                        cursor={{ fill: "rgba(148,163,184,0.08)" }}
                                    />

                                    <Bar
                                        dataKey="stop_count"
                                        name="Stops"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={34}
                                    >
                                        {response.route_distribution.map(
                                            (item, index) => (
                                                <Cell
                                                    key={item.distinct_route_count}
                                                    fill={
                                                        item.distinct_route_count === 1
                                                            ? "#F59E0B"
                                                            : DISTRIBUTION_COLORS[
                                                                index % DISTRIBUTION_COLORS.length
                                                            ]
                                                    }
                                                />
                                            )
                                        )}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/5 pt-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-2">
                                <span className="size-2 rounded-full bg-amber-400" />
                                Single-route stops
                            </span>

                            <span className="flex items-center gap-2">
                                <span className="size-2 rounded-full bg-sky-400" />
                                Multi-route connectivity
                            </span>

                            <span>
                                {formatNumber(analysis.totalStops)} stops analysed
                            </span>
                        </div>
                    </div>
                </section>

                {/* Most connected stops */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            Most Connected Stops
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Identify stops served by the greatest number
                            of distinct routes across the network.
                        </p>
                    </div>

                    <div className="min-w-0 [&>*]:h-full">
                        <RouteCoverageChart />
                    </div>
                </section>

                {/* Route coverage ranking */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            Route Stop Coverage Ranking
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Compare the number of distinct ordinary stops
                            served by individual routes.
                        </p>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                        <div className="flex flex-col gap-3 border-b border-white/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                            <div>
                                <h3 className="text-sm font-semibold text-foreground">
                                    Routes ranked by stops served
                                </h3>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Higher values indicate wider stop coverage.
                                </p>
                            </div>

                            <div className="relative w-full sm:max-w-xs">
                                <Search
                                    size={16}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Search route name or ID..."
                                    className="h-10 w-full rounded-lg border border-white/10 bg-[#0B1729] pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-sky-400/50"
                                />
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left text-sm">
                                <thead className="border-b border-white/5 bg-[#0B1729]/50 text-xs text-muted-foreground">
                                    <tr>
                                        <th className="px-5 py-4 font-medium">
                                            Rank
                                        </th>

                                        <th className="px-5 py-4 font-medium">
                                            Route
                                        </th>

                                        <th className="px-5 py-4 font-medium">
                                            Route description
                                        </th>

                                        <th className="px-5 py-4 text-right font-medium">
                                            Distinct stops
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-white/5">
                                    {filteredRoutes.map((route) => (
                                        <tr
                                            key={route.route_id}
                                            className="transition-colors hover:bg-white/[0.025]"
                                        >
                                            <td className="px-5 py-4">
                                                <span className="flex size-7 items-center justify-center rounded-lg bg-[#203A59] text-xs font-semibold text-sky-300">
                                                    {analysis.routeReach.findIndex(
                                                        (item) =>
                                                            item.route_id === route.route_id
                                                    ) + 1}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span className="font-semibold text-foreground">
                                                    {route.route_short_name}
                                                </span>

                                                <p className="mt-0.5 text-[10px] text-muted-foreground">
                                                    ID: {route.route_id}
                                                </p>
                                            </td>

                                            <td className="max-w-[360px] px-5 py-4">
                                                <p className="leading-5 text-muted-foreground">
                                                    {route.route_long_name}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4 text-right">
                                                <span className="font-bold tabular-nums text-sky-300">
                                                    {formatNumber(route.distinct_stop_count)}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredRoutes.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={4}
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
                                {analysis.routeReach.length} available route records.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Network insights */}
                <section className="space-y-4">
                    <div>
                        <h2 className="text-lg font-semibold text-foreground">
                            Network Connectivity Insights
                        </h2>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Key observations derived from the stop
                            connectivity distribution and route coverage data.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

                        {/* Most common connectivity */}
                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
                            <div className="flex items-center gap-2 text-sky-400">
                                <Activity size={18} />

                                <h3 className="text-sm font-semibold text-foreground">
                                    Most common connectivity
                                </h3>
                            </div>

                            <p className="mt-4 text-2xl font-bold text-foreground">
                                {analysis.mostCommonConnectivity?.distinct_route_count ?? 0}{" "}
                                {analysis.mostCommonConnectivity?.distinct_route_count === 1
                                    ? "route"
                                    : "routes"}
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Most frequently occurring route count per stop.
                            </p>

                            <p className="mt-3 text-sm font-medium text-sky-300">
                                {formatNumber(
                                    analysis.mostCommonConnectivity?.stop_count ?? 0
                                )}{" "}
                                stops
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                {formatPercentage(analysis.commonConnectivityPercentage)}
                                {" "}of all ordinary stops.
                            </p>
                        </div>

                        {/* Most connected stop */}
                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
                            <div className="flex items-center gap-2 text-indigo-400">
                                <Network size={18} />

                                <h3 className="text-sm font-semibold text-foreground">
                                    Most connected stop
                                </h3>
                            </div>

                            <p className="mt-4 text-2xl font-bold text-foreground">
                                {analysis.highestConnectedStop?.distinct_route_count ?? 0} routes
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Highest distinct route connectivity.
                            </p>

                            <p className="mt-3 text-sm font-medium leading-5 text-indigo-300">
                                {analysis.highestConnectedStop?.stop_name ?? "No stop data available"}
                            </p>

                            <p className="mt-2 text-xs text-muted-foreground">
                                Stop ID: {analysis.highestConnectedStop?.stop_id ?? "N/A"}
                            </p>
                        </div>

                        {/* Widest route reach */}
                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
                            <div className="flex items-center gap-2 text-cyan-400">
                                <Bus size={18} />

                                <h3 className="text-sm font-semibold text-foreground">
                                    Widest route reach
                                </h3>
                            </div>

                            <p className="mt-4 text-2xl font-bold text-foreground">
                                {formatNumber(
                                    analysis.highestRouteReach?.distinct_stop_count ?? 0
                                )}{" "}
                                stops
                            </p>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Highest distinct stop coverage.
                            </p>

                            <p className="mt-3 text-sm font-medium leading-5 text-cyan-300">
                                Route {analysis.highestRouteReach?.route_short_name ?? "N/A"}
                            </p>

                            <p className="mt-2 text-xs text-muted-foreground">
                                {analysis.highestRouteReach?.route_long_name ?? "No route data available"}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Methodology */}
                <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex items-center gap-2">
                            <Activity
                                size={18}
                                className="text-sky-400"
                            />

                            <h2 className="text-sm font-semibold text-foreground">
                                Understanding stop connectivity
                            </h2>
                        </div>

                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            Stop connectivity is measured using the number
                            of distinct routes serving each ordinary stop.
                            Stops served by one route have single-route
                            coverage, while stops served by multiple routes
                            have multi-route connectivity. The average
                            routes-per-stop metric is calculated by dividing
                            the total route-stop connections by the total
                            number of ordinary stops.
                        </p>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex items-center gap-2">
                            <ChartColumnIncreasing
                                size={18}
                                className="text-indigo-400"
                            />

                            <h2 className="text-sm font-semibold text-foreground">
                                Data scope and methodology
                            </h2>
                        </div>

                        <p className="mt-3 text-sm leading-6 text-muted-foreground">
                            Analysis uses the Translink SEQ scheduled GTFS
                            dataset. Only records with GTFS location_type
                            equal to 0 are included, representing ordinary
                            stops rather than parent station records.
                            Route coverage counts distinct stops associated
                            with each route in the processed dataset.
                        </p>
                    </div>
                </section>

                {/* Data source */}
                <p className="border-t border-border/60 pt-4 text-[11px] leading-5 text-muted-foreground sm:text-xs">
                    Source: Translink South East Queensland scheduled GTFS
                    feed. Stop coverage figures represent the processed
                    ordinary-stop dataset. Route rankings display the
                    available route records ranked by distinct stops served.
                    These figures describe scheduled network coverage,
                    not actual passenger boardings or real-time service
                    performance.
                </p>

            </section>
        </AppShell>
    );
}
