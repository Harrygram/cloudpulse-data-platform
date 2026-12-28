
"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/dashboard/app-shell";
import {
    Activity,
    Layers3,
    MapPin,
    Network,
    Route,
    Search,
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

    type DistributionData = {
    distinct_route_count: number;
    stop_count: number;
    };

    type RouteCoverageData = {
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
    route_distribution: DistributionData[];
    route_stop_coverage: RouteCoverageData[];
    };

    const COLORS = [
    "#7DD3FC",
    "#818CF8",
    "#22D3EE",
    "#6366F1",
    "#38BDF8",
    "#A78BFA",
    "#06B6D4",
    "#4F46E5",
    ];

    const formatNumber = (value: number) =>
    value.toLocaleString("en-AU");

    export default function ScheduledVisitsPage() {
    const [response, setResponse] =
        useState<StopCoverageResponse | null>(null);

    const [search, setSearch] = useState("");
    const [error, setError] = useState(false);

    useEffect(() => {
        fetch("/data/stop_coverage.json")
        .then((res) => {
            if (!res.ok) {
            throw new Error("Unable to load stop coverage data");
            }

            return res.json();
        })
        .then((data: StopCoverageResponse) => setResponse(data))
        .catch(() => setError(true));
    }, []);

    const analysis = useMemo(() => {
        if (!response) return null;

        const busiestStops = [...response.top_scheduled_visits].sort(
        (a, b) =>
            b.scheduled_stop_visit_count -
            a.scheduled_stop_visit_count
        );

        const connectedStops = [...response.top_route_coverage].sort(
        (a, b) => b.distinct_route_count - a.distinct_route_count
        );

        const routesByCoverage = [...response.route_stop_coverage].sort(
        (a, b) => b.distinct_stop_count - a.distinct_stop_count
        );

        const busiestStop = busiestStops[0];
        const mostConnectedStop = connectedStops[0];

        const totalTopVisits = busiestStops.reduce(
        (sum, stop) => sum + stop.scheduled_stop_visit_count,
        0
        );

        const singleRouteStops =
        response.route_distribution.find(
            (item) => item.distinct_route_count === 1
        )?.stop_count ?? 0;

        const multiRouteStops =
        response.metadata.total_ordinary_stops - singleRouteStops;

        const averageRoutesPerStop =
        response.route_distribution.reduce(
            (sum, item) =>
            sum + item.distinct_route_count * item.stop_count,
            0
        ) / response.metadata.total_ordinary_stops;

        const highestCoverageRoute = routesByCoverage[0];

        return {
        busiestStops,
        connectedStops,
        routesByCoverage,
        busiestStop,
        mostConnectedStop,
        totalTopVisits,
        singleRouteStops,
        multiRouteStops,
        averageRoutesPerStop,
        highestCoverageRoute,
        };
    }, [response]);

    const filteredStops = useMemo(() => {
        if (!analysis) return [];

        const query = search.trim().toLowerCase();

        return analysis.busiestStops.filter(
        (stop) =>
            stop.stop_name.toLowerCase().includes(query) ||
            stop.stop_id.toLowerCase().includes(query)
        );
    }, [analysis, search]);

    if (error) {
        return (
        <AppShell>
            <div className="rounded-xl border border-white/5 bg-[#172A43] p-6 text-sm text-red-300">
            Unable to load scheduled visits analytics.
            </div>
        </AppShell>
        );
    }

    const metrics =
        response && analysis
        ? [
            {
                label: "Ordinary stops",
                value: formatNumber(
                response.metadata.total_ordinary_stops
                ),
                detail: "Across the SEQ network",
                icon: MapPin,
            },
            {
                label: "Top 20 scheduled visits",
                value: formatNumber(analysis.totalTopVisits),
                detail: "Combined scheduled activity",
                icon: Activity,
            },
            {
                label: "Highest stop activity",
                value: formatNumber(
                analysis.busiestStop.scheduled_stop_visit_count
                ),
                detail: analysis.busiestStop.stop_name,
                icon: TrendingUp,
            },
            {
                label: "Most connected stop",
                value: `${analysis.mostConnectedStop.distinct_route_count} routes`,
                detail: analysis.mostConnectedStop.stop_name,
                icon: Network,
            },
            ]
        : [];

    return (
        <AppShell>
        <section className="mx-auto w-full max-w-[1600px] space-y-6 sm:space-y-8">

            {/* Page heading */}
            <div>
            <p className="text-xs font-medium tracking-wider text-primary sm:text-sm">
                ANALYTICS / SCHEDULED VISITS
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Scheduled Visits
            </h1>

            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                Explore scheduled public transport activity across ordinary
                stops throughout South East Queensland. Identify the busiest
                locations, compare route connectivity and examine how services
                are distributed across the stop network.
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

                    <p className="mt-0.5 truncate text-[10px] text-muted-foreground sm:text-xs">
                        {metric.detail}
                    </p>
                    </div>
                </div>
                );
            })}
            </div>

            {!response || !analysis ? (
            <div className="rounded-xl border border-white/5 bg-[#172A43] p-6 text-sm text-muted-foreground">
                Loading scheduled visits analytics...
            </div>
            ) : (
            <>
                {/* Busiest stops */}
                <section className="space-y-4">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                    <div>
                    <h2 className="text-lg font-semibold text-foreground">
                        Busiest Stops
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Ranked by total scheduled stop visits across the feed
                        period.
                    </p>
                    </div>

                    <div className="relative w-full sm:max-w-xs">
                    <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    />

                    <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search stop name or ID..."
                        className="h-10 w-full rounded-lg border border-white/10 bg-[#172A43] pl-9 pr-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-sky-400/50"
                    />
                    </div>
                </div>

                <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                    <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="border-b border-white/5 bg-[#0B1729]/50 text-xs text-muted-foreground">
                        <tr>
                            <th className="px-5 py-4 font-medium">Rank</th>
                            <th className="px-5 py-4 font-medium">Stop</th>
                            <th className="px-5 py-4 text-right font-medium">
                            Scheduled visits
                            </th>
                            <th className="px-5 py-4 text-right font-medium">
                            Distinct routes
                            </th>
                            <th className="px-5 py-4 text-right font-medium">
                            Distinct trips
                            </th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-white/5">
                        {filteredStops.map((stop) => {
                            const rank =
                            analysis.busiestStops.findIndex(
                                (item) => item.stop_id === stop.stop_id
                            ) + 1;

                            return (
                            <tr
                                key={stop.stop_id}
                                className="transition-colors hover:bg-white/[0.025]"
                            >
                                <td className="px-5 py-4">
                                <span className="flex size-7 items-center justify-center rounded-lg bg-sky-400/10 text-xs font-bold text-sky-300">
                                    {rank}
                                </span>
                                </td>

                                <td className="max-w-[350px] px-5 py-4">
                                <p className="font-medium text-foreground">
                                    {stop.stop_name}
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Stop ID: {stop.stop_id}
                                </p>
                                </td>

                                <td className="px-5 py-4 text-right font-semibold tabular-nums text-sky-300">
                                {formatNumber(
                                    stop.scheduled_stop_visit_count
                                )}
                                </td>

                                <td className="px-5 py-4 text-right tabular-nums text-foreground">
                                {stop.distinct_route_count}
                                </td>

                                <td className="px-5 py-4 text-right tabular-nums text-muted-foreground">
                                {formatNumber(stop.distinct_trip_count)}
                                </td>
                            </tr>
                            );
                        })}

                        {filteredStops.length === 0 && (
                            <tr>
                            <td
                                colSpan={5}
                                className="px-5 py-10 text-center text-sm text-muted-foreground"
                            >
                                No matching stops found.
                            </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                    </div>

                    <div className="border-t border-white/5 px-5 py-3">
                    <p className="text-xs text-muted-foreground">
                        Showing {filteredStops.length} of{" "}
                        {analysis.busiestStops.length} available ranked stops.
                    </p>
                    </div>
                </div>
                </section>

                {/* Route connectivity and network insights */}
                <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">
                    Network Connectivity
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                    Examine how routes connect across ordinary stops and
                    how connectivity is distributed throughout the network.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">

                    {/* Highest route connectivity */}
                    <div className="h-full rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                    <div className="flex items-center gap-2">
                        <Network size={18} className="text-sky-400" />

                        <h2 className="text-base font-semibold text-foreground">
                        Highest Route Connectivity
                        </h2>
                    </div>

                    <p className="mt-1 text-xs text-muted-foreground">
                        Stops served by the greatest number of distinct routes.
                    </p>

                    <div className="mt-5 space-y-4">
                        {analysis.connectedStops
                        .slice(0, 10)
                        .map((stop, index) => {
                            const percentage =
                            (stop.distinct_route_count /
                                analysis.connectedStops[0].distinct_route_count) *
                            100;

                            return (
                            <div key={stop.stop_id}>
                                <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-foreground">
                                    {index + 1}. {stop.stop_name}
                                    </p>

                                    <p className="mt-0.5 text-[10px] text-muted-foreground">
                                    Stop ID: {stop.stop_id}
                                    </p>
                                </div>

                                <span className="shrink-0 text-sm font-bold tabular-nums text-sky-300">
                                    {stop.distinct_route_count}
                                </span>
                                </div>

                                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#0B1729]">
                                <div
                                    className="h-full rounded-full bg-sky-400"
                                    style={{ width: `${percentage}%` }}
                                />
                                </div>
                            </div>
                            );
                        })}
                    </div>
                    </div>

                    {/* Network insights */}
                    <div className="flex h-full flex-col gap-4">

                    {/* Stop network distribution */}
                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex items-center gap-2">
                        <MapPin size={18} className="text-cyan-400" />

                        <h2 className="text-base font-semibold text-foreground">
                            Stop Network Distribution
                        </h2>
                        </div>

                        <p className="mt-1 text-xs text-muted-foreground">
                        How ordinary stops are distributed by route
                        connectivity.
                        </p>

                        <div className="mt-5 h-[260px] min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                            data={response.route_distribution}
                            margin={{
                                top: 10,
                                right: 10,
                                left: -15,
                                bottom: 5,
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
                                axisLine={false}
                                label={{
                                value: "Distinct routes",
                                position: "insideBottom",
                                offset: -2,
                                fill: "#94A3B8",
                                fontSize: 10,
                                }}
                            />

                            <YAxis
                                tick={{ fill: "#94A3B8", fontSize: 10 }}
                                tickLine={false}
                                axisLine={false}
                            />

                            <Tooltip
                                contentStyle={{
                                backgroundColor: "#101B2D",
                                border: "1px solid #334155",
                                borderRadius: "8px",
                                color: "#F8FAFC",
                                }}
                                formatter={(value) => [
                                formatNumber(Number(value)),
                                "Stops",
                                ]}
                                labelFormatter={(label) =>
                                `${label} distinct route(s)`
                                }
                            />

                            <Bar
                                dataKey="stop_count"
                                name="Stops"
                                fill="#7DD3FC"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={24}
                            >
                                {response.route_distribution.map(
                                (item, index) => (
                                    <Cell
                                    key={item.distinct_route_count}
                                    fill={COLORS[index % COLORS.length]}
                                    />
                                )
                                )}
                            </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Network connectivity summary */}
                    <div className="flex flex-1 flex-col rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex items-center gap-2">
                        <Layers3 size={18} className="text-indigo-400" />

                        <h2 className="text-sm font-semibold text-foreground">
                            Network Connectivity Summary
                        </h2>
                        </div>

                        <div className="mt-5 flex flex-1 flex-col justify-between gap-5">

                        {/* Single-route stops */}
                        <div>
                            <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                Single-route stops
                            </p>

                            <p className="text-sm font-bold text-foreground">
                                {formatNumber(analysis.singleRouteStops)}
                            </p>
                            </div>

                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#0B1729]">
                            <div
                                className="h-full rounded-full bg-indigo-400"
                                style={{
                                width: `${
                                    (analysis.singleRouteStops /
                                    response.metadata.total_ordinary_stops) *
                                    100
                                }%`,
                                }}
                            />
                            </div>
                        </div>

                        {/* Multi-route stops */}
                        <div>
                            <div className="flex items-center justify-between gap-3">
                            <p className="text-sm text-muted-foreground">
                                Multi-route stops
                            </p>

                            <p className="text-sm font-bold text-foreground">
                                {formatNumber(analysis.multiRouteStops)}
                            </p>
                            </div>

                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#0B1729]">
                            <div
                                className="h-full rounded-full bg-cyan-400"
                                style={{
                                width: `${
                                    (analysis.multiRouteStops /
                                    response.metadata.total_ordinary_stops) *
                                    100
                                }%`,
                                }}
                            />
                            </div>
                        </div>

                        {/* Summary metrics */}
                        <div className="grid grid-cols-2 gap-3 border-t border-white/5 pt-4">
                            <div>
                            <p className="text-xs text-muted-foreground">
                                Single-route share
                            </p>

                            <p className="mt-1 text-xl font-bold text-indigo-300">
                                {(
                                (analysis.singleRouteStops /
                                    response.metadata.total_ordinary_stops) *
                                100
                                ).toFixed(1)}
                                %
                            </p>
                            </div>

                            <div>
                            <p className="text-xs text-muted-foreground">
                                Average routes per stop
                            </p>

                            <p className="mt-1 text-xl font-bold text-cyan-300">
                                {analysis.averageRoutesPerStop.toFixed(2)}
                            </p>
                            </div>
                        </div>
                        </div>
                    </div>
                    </div>
                </div>
                </section>

                {/* Routes by stop coverage */}
                <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">
                    Routes by Stop Coverage
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                    Routes ranked by the number of distinct ordinary stops
                    served across the scheduled network.
                    </p>
                </div>

                <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                    <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="border-b border-white/5 bg-[#0B1729]/50 text-xs text-muted-foreground">
                        <tr>
                            <th className="px-5 py-4 font-medium">Rank</th>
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
                        {analysis.routesByCoverage
                            .slice(0, 30)
                            .map((route, index) => (
                            <tr
                                key={route.route_id}
                                className="transition-colors hover:bg-white/[0.025]"
                            >
                                <td className="px-5 py-4">
                                <span className="flex size-7 items-center justify-center rounded-lg bg-cyan-400/10 text-xs font-bold text-cyan-300">
                                    {index + 1}
                                </span>
                                </td>

                                <td className="px-5 py-4">
                                <span className="font-semibold text-foreground">
                                    {route.route_short_name}
                                </span>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    Route ID: {route.route_id}
                                </p>
                                </td>

                                <td className="max-w-[500px] px-5 py-4 text-muted-foreground">
                                {route.route_long_name}
                                </td>

                                <td className="px-5 py-4 text-right font-semibold tabular-nums text-cyan-300">
                                {formatNumber(route.distinct_stop_count)}
                                </td>
                            </tr>
                            ))}
                        </tbody>
                    </table>
                    </div>

                    <div className="border-t border-white/5 px-5 py-3">
                    <p className="text-xs text-muted-foreground">
                        Displaying the top{" "}
                        {Math.min(30, analysis.routesByCoverage.length)} routes
                        ranked by distinct stop coverage.
                    </p>
                    </div>
                </div>
                </section>

                {/* Key findings */}
                <section className="space-y-4">
                <div>
                    <h2 className="text-lg font-semibold text-foreground">
                    Key Findings
                    </h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                    Highlights from scheduled stop activity and network
                    connectivity.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">

                    {/* Highest scheduled activity */}
                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                    <div className="flex items-center gap-2">
                        <TrendingUp size={18} className="text-sky-400" />

                        <h2 className="text-sm font-semibold text-foreground">
                        Highest Scheduled Activity
                        </h2>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {analysis.busiestStop.stop_name} recorded{" "}
                        <span className="font-semibold text-sky-300">
                        {formatNumber(
                            analysis.busiestStop.scheduled_stop_visit_count
                        )}{" "}
                        scheduled visits
                        </span>
                        , the highest count among the displayed top 20 stops.
                        It is served by{" "}
                        {analysis.busiestStop.distinct_route_count} distinct
                        routes.
                    </p>
                    </div>

                    {/* Highest route connectivity */}
                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                    <div className="flex items-center gap-2">
                        <Route size={18} className="text-cyan-400" />

                        <h2 className="text-sm font-semibold text-foreground">
                        Highest Route Connectivity
                        </h2>
                    </div>

                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {analysis.mostConnectedStop.stop_name} has the highest
                        displayed route connectivity, with{" "}
                        <span className="font-semibold text-cyan-300">
                        {analysis.mostConnectedStop.distinct_route_count}{" "}
                        distinct routes
                        </span>
                        . The route with the widest stop coverage is route{" "}
                        {analysis.highestCoverageRoute.route_short_name},
                        serving{" "}
                        {analysis.highestCoverageRoute.distinct_stop_count}{" "}
                        distinct stops.
                    </p>
                    </div>
                </div>
                </section>
            </>
            )}

            {/* Data source */}
            <p className="border-t border-border/60 pt-4 text-[11px] leading-5 text-muted-foreground sm:text-xs">
            Source: TransLink SEQ scheduled GTFS feed. Coverage: 26 November
            2026 to 25 January 2027. Scheduled visits represent stop-level
            scheduled trip activity, not passenger boardings or actual ridership.
            Stop rankings and route coverage are limited to the records supplied
            in the analytics export.
            </p>
        </section>
        </AppShell>
    );
}
