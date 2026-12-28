
"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import {
    ResponsiveContainer,
    Tooltip,
    Treemap,
} from "recharts";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

type RouteStopCoverage = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    distinct_stop_count: number;
};

type StopCoverageResponse = {
    metadata: {
        total_ordinary_stops: number;
    };
    route_stop_coverage: RouteStopCoverage[];
};

type TreemapNode = {
    name: string;
    route_id: string;
    route_long_name: string;
    distinct_stop_count: number;
    fill: string;
};

type StopDistributionChartProps = {
    showExploreLink?: boolean;
};

const TREEMAP_COLORS = [
    "#2563EB", "#3B82F6", "#0EA5E9", "#06B6D4", "#0891B2",
    "#6366F1", "#4F46E5", "#818CF8", "#14B8A6", "#0D9488",
    "#38BDF8", "#60A5FA", "#64748B", "#475569", "#22D3EE",
];

function RouteTooltip({ active, payload }: any) {
    if (!active || !payload?.length) return null;

    const route = payload[0]?.payload as TreemapNode | undefined;
    if (!route) return null;

    return (
        <div className="min-w-[200px] max-w-[260px] rounded-xl border border-white/10 bg-[#0B1729] p-3 shadow-2xl">
            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-slate-400">
                Route
            </p>

            <h3 className="text-lg font-extrabold text-white">
                {route.name}
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-slate-300">
                {route.route_long_name}
            </p>

            <div className="my-2 border-t border-white/10" />

            <div className="flex items-center justify-between">
                <span className="text-sm text-slate-400">Distinct stops</span>
                <span className="text-base font-bold text-white">
                    {route.distinct_stop_count}
                </span>
            </div>

            <p className="mt-2 text-xs text-slate-500">
                Route ID: {route.route_id}
            </p>
        </div>
    );
}

function CustomTreemapContent(props: any) {
    const { x, y, width, height, name, fill } = props;

    if (
        typeof x !== "number" ||
        typeof y !== "number" ||
        typeof width !== "number" ||
        typeof height !== "number" ||
        width <= 0 ||
        height <= 0
    ) {
        return null;
    }

    const showName = width > 35 && height > 24;

    const fontSize = Math.min(
        17,
        Math.max(10, Math.min(width / 4, height / 2.5))
    );

    return (
        <g>
            <rect
                x={x}
                y={y}
                width={width}
                height={height}
                rx={5}
                ry={5}
                fill={fill || "#3B82F6"}
                stroke="#172A43"
                strokeWidth={3}
                className="transition-opacity duration-200 hover:opacity-80"
            />

            {showName && (
                <text
                    x={x + width / 2}
                    y={y + height / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FFFFFF"
                    fontSize={fontSize}
                    fontWeight={800}
                    pointerEvents="none"
                    style={{
                        stroke: "none",
                        paintOrder: "normal",
                    }}
                >
                    {name}
                </text>
            )}
        </g>
    );
}

export function StopDistributionChart({
    showExploreLink = false,
}: StopDistributionChartProps) {
    const [dataset, setDataset] =
        React.useState<StopCoverageResponse | null>(null);

    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        let cancelled = false;

        async function loadData() {
            try {
                const response = await fetch("/data/stop_coverage.json");

                if (!response.ok) {
                    throw new Error(
                        `Failed to load route data (${response.status}).`
                    );
                }

                const data: StopCoverageResponse = await response.json();

                if (!Array.isArray(data.route_stop_coverage)) {
                    throw new Error("Route coverage data is missing or invalid.");
                }

                if (!cancelled) {
                    setDataset(data);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Something went wrong."
                    );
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

    const chartData: TreemapNode[] = React.useMemo(() => {
        if (!dataset) return [];

        return dataset.route_stop_coverage.map((route, index) => ({
            name: route.route_short_name,
            route_id: route.route_id,
            route_long_name: route.route_long_name,
            distinct_stop_count: route.distinct_stop_count,
            fill: TREEMAP_COLORS[index % TREEMAP_COLORS.length],
        }));
    }, [dataset]);

    const totalRoutes = chartData.length;

    const highestCoverage = chartData.reduce(
        (highest, route) =>
            route.distinct_stop_count > highest.distinct_stop_count
                ? route
                : highest,
        chartData[0] ?? {
            name: "-",
            route_id: "-",
            route_long_name: "-",
            distinct_stop_count: 0,
            fill: "#3B82F6",
        }
    );

    const averageStops =
        totalRoutes > 0
            ? Math.round(
                  chartData.reduce(
                      (sum, route) => sum + route.distinct_stop_count,
                      0
                  ) / totalRoutes
              )
            : 0;

    return (
        <Card className="relative flex h-full min-w-0 flex-col overflow-hidden border-white/5 bg-[#172A43]">
            <CardHeader className="shrink-0">
                <CardTitle className="text-base font-semibold text-white">
                    Stop Route Distribution
                </CardTitle>

                <CardDescription className="text-slate-400">
                    Distinct stops served by individual routes.
                </CardDescription>
            </CardHeader>

            <CardContent className="flex min-h-0 min-w-0 flex-1 flex-col pb-12">
                {loading ? (
                    <div className="flex min-h-[220px] flex-1 items-center justify-center text-sm text-slate-400">
                        Loading route distribution...
                    </div>
                ) : error ? (
                    <div className="flex min-h-[220px] flex-1 items-center justify-center text-sm text-red-400">
                        {error}
                    </div>
                ) : chartData.length === 0 ? (
                    <div className="flex min-h-[220px] flex-1 items-center justify-center text-sm text-slate-400">
                        No route coverage records available.
                    </div>
                ) : (
                    <>
                        <div className="mb-3 grid shrink-0 grid-cols-3 gap-2">
                            <div className="min-w-0 rounded-lg bg-[#203A59] p-2 sm:p-3">
                                <p className="text-[10px] leading-4 text-slate-400 sm:text-xs">
                                    Routes shown
                                </p>
                                <p className="mt-1 text-lg font-bold text-white sm:text-xl">
                                    {totalRoutes}
                                </p>
                            </div>

                            <div className="min-w-0 rounded-lg bg-[#203A59] p-2 sm:p-3">
                                <p className="text-[10px] leading-4 text-slate-400 sm:text-xs">
                                    Most stops
                                </p>
                                <p className="mt-1 text-lg font-bold text-white sm:text-xl">
                                    {highestCoverage.distinct_stop_count}
                                </p>
                            </div>

                            <div className="min-w-0 rounded-lg bg-[#203A59] p-2 sm:p-3">
                                <p className="text-[10px] leading-4 text-slate-400 sm:text-xs">
                                    Average stops
                                </p>
                                <p className="mt-1 text-lg font-bold text-white sm:text-xl">
                                    {averageStops}
                                </p>
                            </div>
                        </div>

                        <div className="min-h-[220px] w-full min-w-0 flex-1">
                            <ResponsiveContainer
                                width="100%"
                                height="100%"
                                minWidth={0}
                                minHeight={0}
                            >
                                <Treemap
                                    data={chartData}
                                    dataKey="distinct_stop_count"
                                    nameKey="name"
                                    aspectRatio={1.5}
                                    stroke="#172A43"
                                    content={<CustomTreemapContent />}
                                    isAnimationActive={false}
                                >
                                    <Tooltip
                                        content={<RouteTooltip />}
                                        cursor={false}
                                        offset={14}
                                        wrapperStyle={{
                                            zIndex: 1000,
                                            outline: "none",
                                            pointerEvents: "none",
                                        }}
                                    />
                                </Treemap>
                            </ResponsiveContainer>
                        </div>

                        <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                            <span>Top 30 routes by distinct stops served</span>
                            <span>Hover over a rectangle for route details</span>
                        </div>
                    </>
                )}
            </CardContent>

            {showExploreLink && (
                <Link
                    href="/stop-distribution"
                    aria-label="Explore Stop Route Distribution"
                    title="Explore Stop Route Distribution"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}
        </Card>
    );
}
