
"use client";

import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/dashboard/app-shell";
import { RouteVariabilityChart } from "@/components/dashboard/charts/route-variability-chart";
import {
    Activity,
    AlertTriangle,
    ArrowDownUp,
    BarChart3,
    CalendarDays,
    Search,
    TrendingUp,
    Zap,
} from "lucide-react";

type RouteData = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    day_type: string;
    total_calendar_days: number;
    active_days: number;
    total_departures: number;
    avg_daily_departures: number;
    stddev_daily_departures: number;
    min_daily_departures: number;
    max_daily_departures: number;
    coefficient_of_variation: number;
    variability_rank: number;
    consistency_rank: number;
};

type DistributionRoute = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    day_type: string;
    calendar_days: number;
    active_days: number;
    avg_daily_departures: number;
    stddev_daily_departures: number;
    q1: number;
    median: number;
    q3: number;
    minimum: number;
    maximum: number;
    coefficient_of_variation: number;
    variability_rank: number;
};

type ConsistencyResponse = {
    metadata: {
        weekday_calendar_days: number;
        weekend_calendar_days: number;
        routes_by_day_type: {
            weekday: number;
            weekend: number;
        };
    };
    weekday_most_variable: RouteData[];
    weekday_most_consistent: RouteData[];
    weekend_most_variable: RouteData[];
    weekend_most_consistent: RouteData[];
    weekday_all_routes: RouteData[];
};

type DistributionResponse = {
    metadata: {
        weekday_routes: number;
        weekend_routes: number;
    };
    weekday: DistributionRoute[];
    weekend: DistributionRoute[];
};

type SortKey =
    | "route_short_name"
    | "avg_daily_departures"
    | "coefficient_of_variation"
    | "active_days"
    | "stddev_daily_departures";

const formatNumber = (value: number, decimals = 1) =>
    value.toLocaleString("en-AU", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });

const formatRoute = (route: RouteData | DistributionRoute) =>
    route.route_short_name || route.route_id;

function RankingCard({
    title,
    description,
    routes,
}: {
    title: string;
    description: string;
    routes: RouteData[];
}) {
    return (
        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-sm font-semibold text-foreground">
                        {title}
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>

                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-400/10 text-amber-400">
                    <TrendingUp size={18} />
                </div>
            </div>

            <div className="mt-5 space-y-3">
                {routes.slice(0, 10).map((route, index) => (
                    <div
                        key={route.route_id}
                        className="flex items-center gap-3 border-b border-white/5 pb-3 last:border-0 last:pb-0"
                    >
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#0B1729] text-xs font-semibold text-muted-foreground">
                            {index + 1}
                        </span>

                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-foreground">
                                {formatRoute(route)}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">
                                {route.route_long_name}
                            </p>
                            <p className="mt-1 text-[10px] text-muted-foreground">
                                {formatNumber(route.avg_daily_departures)}{" "}
                                departures/day · Range{" "}
                                {formatNumber(route.min_daily_departures, 0)}
                                {" – "}
                                {formatNumber(route.max_daily_departures, 0)}
                            </p>
                        </div>

                        <div className="shrink-0 text-right">
                            <p className="text-sm font-semibold tabular-nums text-amber-400">
                                {formatNumber(
                                    route.coefficient_of_variation,
                                    2
                                )}
                                %
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                                CV
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DistributionComparison({
    routes,
    title,
    description,
}: {
    routes: DistributionRoute[];
    title: string;
    description: string;
}) {
    return (
        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
            <div>
                <h3 className="text-sm font-semibold text-foreground">
                    {title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                    {description}
                </p>
            </div>

            <div className="mt-5 space-y-4">
                {routes.slice(0, 5).map((route) => {
                    const range = route.maximum - route.minimum;
                    const barWidth = Math.min(
                        100,
                        (range /
                            Math.max(
                                ...routes.map(
                                    (item) => item.maximum - item.minimum
                                ),
                                1
                            )) *
                            100
                    );

                    return (
                        <div key={route.route_id}>
                            <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-foreground">
                                        Route {formatRoute(route)}
                                    </p>
                                    <p className="truncate text-xs text-muted-foreground">
                                        {route.route_long_name}
                                    </p>
                                </div>
                                <p className="shrink-0 text-sm font-semibold tabular-nums text-sky-300">
                                    {formatNumber(range, 0)}
                                </p>
                            </div>

                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#0B1729]">
                                <div
                                    className="h-full rounded-full bg-sky-400"
                                    style={{ width: `${barWidth}%` }}
                                />
                            </div>

                            <div className="mt-1 flex justify-between text-[10px] text-muted-foreground">
                                <span>
                                    Min {formatNumber(route.minimum, 0)}
                                </span>
                                <span>
                                    Avg {formatNumber(route.avg_daily_departures)}
                                </span>
                                <span>
                                    Max {formatNumber(route.maximum, 0)}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function ServiceVariabilityPage() {
    const [consistency, setConsistency] =
        useState<ConsistencyResponse | null>(null);

    const [distribution, setDistribution] =
        useState<DistributionResponse | null>(null);

    const [error, setError] = useState(false);
    const [search, setSearch] = useState("");
    const [sortKey, setSortKey] =
        useState<SortKey>("coefficient_of_variation");
    const [sortAscending, setSortAscending] = useState(false);
    const [page, setPage] = useState(1);

    const pageSize = 15;

    useEffect(() => {
        Promise.all([
            fetch("/data/route_consistency.json"),
            fetch("/data/route_variability_distribution.json"),
        ])
            .then(async ([consistencyResponse, distributionResponse]) => {
                if (!consistencyResponse.ok || !distributionResponse.ok) {
                    throw new Error("Unable to load variability data");
                }

                const [consistencyData, distributionData] =
                    await Promise.all([
                        consistencyResponse.json(),
                        distributionResponse.json(),
                    ]);

                setConsistency(consistencyData);
                setDistribution(distributionData);
            })
            .catch(() => setError(true));
    }, []);

    const analysis = useMemo(() => {
        if (!consistency || !distribution) return null;

        const routes = consistency.weekday_all_routes.filter(
            (route) =>
                Number.isFinite(route.coefficient_of_variation) &&
                route.coefficient_of_variation >= 0
        );

        const sortedCV = routes
            .map((route) => route.coefficient_of_variation)
            .sort((a, b) => a - b);

        const middle = Math.floor(sortedCV.length / 2);

        const medianCV =
            sortedCV.length % 2 === 0
                ? (sortedCV[middle - 1] + sortedCV[middle]) / 2
                : sortedCV[middle];

        const averageCV =
            routes.reduce(
                (sum, route) => sum + route.coefficient_of_variation,
                0
            ) / (routes.length || 1);

        const zeroVariation = routes.filter(
            (route) => route.coefficient_of_variation === 0
        ).length;

        const highVariation = routes.filter(
            (route) => route.coefficient_of_variation > 20
        ).length;

        const largestRange = distribution.weekday
            .concat(distribution.weekend)
            .reduce(
                (largest, route) =>
                    Math.max(largest, route.maximum - route.minimum),
                0
            );

        return {
            routes,
            medianCV,
            averageCV,
            zeroVariation,
            highVariation,
            largestRange,
            mostVariable: consistency.weekday_most_variable[0],
            weekendMostVariable: consistency.weekend_most_variable[0],
        };
    }, [consistency, distribution]);

    const filteredRoutes = useMemo(() => {
        if (!analysis) return [];

        const query = search.trim().toLowerCase();

        const filtered = analysis.routes.filter((route) =>
            [
                formatRoute(route),
                route.route_id,
                route.route_long_name,
            ].some((value) => value.toLowerCase().includes(query))
        );

        return filtered.sort((a, b) => {
            const first = a[sortKey];
            const second = b[sortKey];

            const comparison =
                typeof first === "string" &&
                typeof second === "string"
                    ? first.localeCompare(second)
                    : Number(first) - Number(second);

            return sortAscending ? comparison : -comparison;
        });
    }, [analysis, search, sortKey, sortAscending]);

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRoutes.length / pageSize)
    );

    const paginatedRoutes = filteredRoutes.slice(
        (page - 1) * pageSize,
        page * pageSize
    );

    useEffect(() => {
        setPage(1);
    }, [search, sortKey, sortAscending]);

    const metrics =
        consistency && distribution && analysis
            ? [
                  {
                      label: "Weekday routes",
                      value: consistency.metadata.routes_by_day_type.weekday.toLocaleString(),
                      detail: "Full route dataset",
                      icon: Activity,
                  },
                  {
                      label: "Weekend routes",
                      value: consistency.metadata.routes_by_day_type.weekend.toLocaleString(),
                      detail: "Ranking coverage",
                      icon: CalendarDays,
                  },
                  {
                      label: "Median weekday CV",
                      value: `${formatNumber(analysis.medianCV, 2)}%`,
                      detail: "Across weekday routes",
                      icon: BarChart3,
                  },
                  {
                      label: "Highest weekday CV",
                      value: `${formatNumber(
                          analysis.mostVariable?.coefficient_of_variation ?? 0,
                          2
                      )}%`,
                      detail: `Route ${analysis.mostVariable ? formatRoute(analysis.mostVariable) : "N/A"}`,
                      icon: TrendingUp,
                  },
              ]
            : [];

    return (
        <AppShell>
            <section className="mx-auto w-full max-w-[1600px] space-y-6 sm:space-y-8">
                <div>
                    <p className="text-xs font-medium tracking-wider text-primary sm:text-sm">
                        ANALYTICS / SERVICE VARIABILITY
                    </p>

                    <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Service Variability
                    </h1>

                    <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                        Explore fluctuations in scheduled public transport
                        departures across South East Queensland. Compare
                        weekday and weekend patterns, identify routes with
                        changing service frequencies and examine daily
                        departure ranges.
                    </p>
                </div>

                {error && (
                    <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-300">
                        Unable to load service variability data. Check that
                        both JSON files exist in public/data.
                    </div>
                )}

                {!consistency && !error && (
                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-8 text-sm text-muted-foreground">
                        Loading service variability analytics...
                    </div>
                )}

                {consistency && distribution && analysis && (
                    <>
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
                                            <p className="mt-0.5 truncate text-[10px] text-muted-foreground sm:text-xs">
                                                {metric.detail}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Daily Departure Distribution
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Examine how daily scheduled departures
                                    fluctuate for the ten most variable routes
                                    in each day category.
                                </p>
                            </div>

                            <div className="h-[430px] min-w-0 [&>*]:h-full">
                                <RouteVariabilityChart />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Most Variable Routes
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Routes with the highest coefficient of
                                    variation in their scheduled daily
                                    departure counts.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                <RankingCard
                                    title="Weekday Variability"
                                    description="Top-ranked weekday routes"
                                    routes={consistency.weekday_most_variable}
                                />

                                <RankingCard
                                    title="Weekend Variability"
                                    description="Top-ranked weekend routes"
                                    routes={consistency.weekend_most_variable}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Daily Departure Range
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Compare the difference between minimum and
                                    maximum scheduled departures for highly
                                    variable routes.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                                <DistributionComparison
                                    title="Weekday Departure Fluctuations"
                                    description="Five highest-variability weekday routes"
                                    routes={distribution.weekday}
                                />

                                <DistributionComparison
                                    title="Weekend Departure Fluctuations"
                                    description="Five highest-variability weekend routes"
                                    routes={distribution.weekend}
                                />
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Variability Insights
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Key observations from the weekday route
                                    dataset and detailed distribution sample.
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2">
                                        <Zap
                                            size={18}
                                            className="text-emerald-400"
                                        />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            No daily variation
                                        </h3>
                                    </div>
                                    <p className="mt-3 text-2xl font-bold text-emerald-400">
                                        {analysis.zeroVariation}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        Weekday routes with identical
                                        scheduled daily departure counts
                                        across their observations.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2">
                                        <BarChart3
                                            size={18}
                                            className="text-sky-400"
                                        />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            Average weekday CV
                                        </h3>
                                    </div>
                                    <p className="mt-3 text-2xl font-bold text-sky-400">
                                        {formatNumber(analysis.averageCV, 2)}%
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        Mean coefficient of variation across
                                        all analysed weekday routes.
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                    <div className="flex items-center gap-2">
                                        <AlertTriangle
                                            size={18}
                                            className="text-amber-400"
                                        />
                                        <h3 className="text-sm font-semibold text-foreground">
                                            High variability
                                        </h3>
                                    </div>
                                    <p className="mt-3 text-2xl font-bold text-amber-400">
                                        {analysis.highVariation}
                                    </p>
                                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                                        Weekday routes with a CV above 20%,
                                        indicating substantial variation in
                                        scheduled daily departures.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <h2 className="text-lg font-semibold text-foreground">
                                    Weekday Variability Explorer
                                </h2>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    Search and compare schedule variation
                                    across all {analysis.routes.length} weekday
                                    routes.
                                </p>
                            </div>

                            <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                                <div className="flex flex-col gap-3 border-b border-white/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                                    <div className="relative w-full sm:max-w-sm">
                                        <Search
                                            size={17}
                                            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                                        />
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(event) =>
                                                setSearch(event.target.value)
                                            }
                                            placeholder="Search route number or name..."
                                            className="h-10 w-full rounded-lg border border-white/10 bg-[#0B1729] pl-10 pr-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-sky-400/50"
                                        />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <select
                                            value={sortKey}
                                            onChange={(event) =>
                                                setSortKey(
                                                    event.target.value as SortKey
                                                )
                                            }
                                            className="h-10 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0B1729] px-3 text-xs text-foreground outline-none sm:flex-none"
                                        >
                                            <option value="coefficient_of_variation">
                                                Sort by CV
                                            </option>
                                            <option value="stddev_daily_departures">
                                                Sort by standard deviation
                                            </option>
                                            <option value="avg_daily_departures">
                                                Sort by daily departures
                                            </option>
                                            <option value="active_days">
                                                Sort by active days
                                            </option>
                                            <option value="route_short_name">
                                                Sort by route
                                            </option>
                                        </select>

                                        <button
                                            onClick={() =>
                                                setSortAscending(!sortAscending)
                                            }
                                            className="flex h-10 shrink-0 items-center gap-2 rounded-lg border border-white/10 bg-[#0B1729] px-3 text-xs text-foreground transition-colors hover:bg-white/5"
                                        >
                                            <ArrowDownUp size={14} />
                                            {sortAscending
                                                ? "Ascending"
                                                : "Descending"}
                                        </button>
                                    </div>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[820px] text-left text-sm">
                                        <thead className="border-b border-white/5 bg-[#0B1729]/50 text-xs text-muted-foreground">
                                            <tr>
                                                <th className="px-5 py-4 font-medium">
                                                    Route
                                                </th>
                                                <th className="px-5 py-4 text-right font-medium">
                                                    Avg. daily departures
                                                </th>
                                                <th className="px-5 py-4 text-right font-medium">
                                                    Std. deviation
                                                </th>
                                                <th className="px-5 py-4 text-right font-medium">
                                                    CV
                                                </th>
                                                <th className="px-5 py-4 text-right font-medium">
                                                    Daily range
                                                </th>
                                                <th className="px-5 py-4 text-right font-medium">
                                                    Active days
                                                </th>
                                            </tr>
                                        </thead>

                                        <tbody className="divide-y divide-white/5">
                                            {paginatedRoutes.map((route) => (
                                                <tr
                                                    key={route.route_id}
                                                    className="transition-colors hover:bg-white/[0.025]"
                                                >
                                                    <td className="px-5 py-4">
                                                        <p className="font-semibold text-foreground">
                                                            {formatRoute(route)}
                                                        </p>
                                                        <p className="mt-0.5 max-w-[280px] truncate text-xs text-muted-foreground">
                                                            {route.route_long_name}
                                                        </p>
                                                    </td>

                                                    <td className="px-5 py-4 text-right tabular-nums text-foreground">
                                                        {formatNumber(route.avg_daily_departures)}
                                                    </td>

                                                    <td className="px-5 py-4 text-right tabular-nums text-muted-foreground">
                                                        {formatNumber(route.stddev_daily_departures)}
                                                    </td>

                                                    <td className="px-5 py-4 text-right">
                                                        <span
                                                            className={`font-semibold tabular-nums ${
                                                                route.coefficient_of_variation <= 5
                                                                    ? "text-emerald-400"
                                                                    : route.coefficient_of_variation <= 20
                                                                      ? "text-sky-400"
                                                                      : "text-amber-400"
                                                            }`}
                                                        >
                                                            {formatNumber(
                                                                route.coefficient_of_variation,
                                                                2
                                                            )}
                                                            %
                                                        </span>
                                                    </td>

                                                    <td className="px-5 py-4 text-right tabular-nums text-muted-foreground">
                                                        {formatNumber(route.min_daily_departures, 0)}
                                                        {" – "}
                                                        {formatNumber(route.max_daily_departures, 0)}
                                                    </td>

                                                    <td className="px-5 py-4 text-right tabular-nums text-muted-foreground">
                                                        {route.active_days}/{route.total_calendar_days}
                                                    </td>
                                                </tr>
                                            ))}

                                            {paginatedRoutes.length === 0 && (
                                                <tr>
                                                    <td
                                                        colSpan={6}
                                                        className="px-5 py-12 text-center text-sm text-muted-foreground"
                                                    >
                                                        No routes match your search.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="flex flex-col gap-3 border-t border-white/5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                                    <p className="text-xs text-muted-foreground">
                                        Showing{" "}
                                        {filteredRoutes.length === 0
                                            ? 0
                                            : (page - 1) * pageSize + 1}
                                        {" – "}
                                        {Math.min(
                                            page * pageSize,
                                            filteredRoutes.length
                                        )}{" "}
                                        of {filteredRoutes.length} routes
                                    </p>

                                    <div className="flex items-center gap-2">
                                        <button
                                            disabled={page <= 1}
                                            onClick={() =>
                                                setPage((current) =>
                                                    Math.max(1, current - 1)
                                                )
                                            }
                                            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-foreground transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Previous
                                        </button>

                                        <span className="px-2 text-xs tabular-nums text-muted-foreground">
                                            {page} / {totalPages}
                                        </span>

                                        <button
                                            disabled={page >= totalPages}
                                            onClick={() =>
                                                setPage((current) =>
                                                    Math.min(totalPages, current + 1)
                                                )
                                            }
                                            className="rounded-lg border border-white/10 px-3 py-2 text-xs text-foreground transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                <div className="flex items-center gap-2">
                                    <BarChart3
                                        size={18}
                                        className="text-sky-400"
                                    />
                                    <h2 className="text-sm font-semibold text-foreground">
                                        Understanding coefficient of variation
                                    </h2>
                                </div>

                                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                    The coefficient of variation (CV) measures
                                    the standard deviation of daily scheduled
                                    departures relative to their mean. A
                                    higher CV indicates greater variation
                                    relative to the route's average service
                                    frequency.
                                </p>

                                <div className="mt-4 rounded-lg bg-[#0B1729] p-4">
                                    <p className="text-xs text-muted-foreground">
                                        Calculation
                                    </p>
                                    <p className="mt-2 text-sm font-semibold text-sky-300">
                                        CV = (Standard deviation / Mean) × 100
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                                <div className="flex items-center gap-2">
                                    <CalendarDays
                                        size={18}
                                        className="text-indigo-400"
                                    />
                                    <h2 className="text-sm font-semibold text-foreground">
                                        Data coverage and interpretation
                                    </h2>
                                </div>

                                <div className="mt-4 space-y-3 text-sm">
                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Weekday observations
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {consistency.metadata.weekday_calendar_days} days
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Weekend observations
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {consistency.metadata.weekend_calendar_days} days
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Weekday route records
                                        </span>
                                        <span className="font-medium text-foreground">
                                            {analysis.routes.length}
                                        </span>
                                    </div>

                                    <div className="flex justify-between gap-3">
                                        <span className="text-muted-foreground">
                                            Weekend ranking records
                                        </span>
                                        <span className="font-medium text-foreground">
                                            20 most variable + 20 most consistent
                                        </span>
                                    </div>
                                </div>

                                <p className="mt-4 text-xs leading-5 text-muted-foreground">
                                    The weekday explorer contains all available
                                    weekday route records. Weekend comparisons
                                    use the supplied top-ranked routes and
                                    detailed distribution sample.
                                </p>
                            </div>
                        </div>

                        <p className="border-t border-border/60 pt-4 text-[11px] leading-5 text-muted-foreground sm:text-xs">
                            Source: Translink SEQ scheduled GTFS feed.
                            Coverage: 26 November 2026 to 25 January 2027.
                            This analysis examines variation in scheduled
                            departure frequency. It does not measure actual
                            punctuality, cancellations or passenger demand.
                        </p>
                    </>
                )}
            </section>
        </AppShell>
    );
}
