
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

type RouteVariabilityData = {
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

type RouteVariabilityResponse = {
    metadata: {
        title: string;
        description: string;
        unit: string;
        weekday_routes: number;
        weekend_routes: number;
    };
    weekday: RouteVariabilityData[];
    weekend: RouteVariabilityData[];
};

type ChartRoute = {
    route: string;
    routeName: string;
    minimum: number;
    q1: number;
    median: number;
    q3: number;
    maximum: number;
    average: number;
    variation: number;
    variabilityRank: number;
};

type RouteVariabilityChartProps = {
    showExploreLink?: boolean;
};

function BoxPlotChart({ data }: { data: ChartRoute[] }) {
    const width = 900;
    const height = 380;

    const left = 85;
    const right = 45;
    const top = 25;
    const bottom = 48;

    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    const maxValue = Math.max(
        10,
        ...data.map((route) => route.maximum)
    );

    const axisMax = Math.ceil(maxValue / 10) * 10;

    const ticks = Array.from(
        { length: 6 },
        (_, i) => (axisMax / 5) * i
    );

    const rowHeight = plotHeight / Math.max(data.length, 1);

    const x = (value: number) =>
        left + (value / axisMax) * plotWidth;

    return (
        <div className="h-[380px] w-full overflow-hidden">
            <svg
                viewBox={`0 0 ${width} ${height}`}
                className="h-full w-full"
                preserveAspectRatio="xMidYMid meet"
                role="img"
                aria-label="Route daily scheduled departure boxplots"
            >
                {ticks.map((tick, index) => (
                    <g key={index}>
                        <line
                            x1={x(tick)}
                            x2={x(tick)}
                            y1={top}
                            y2={height - bottom}
                            stroke="#334155"
                            strokeDasharray="3 3"
                        />

                        <text
                            x={x(tick)}
                            y={height - 25}
                            fill="#94A3B8"
                            fontSize={11}
                            textAnchor="middle"
                        >
                            {tick.toFixed(0)}
                        </text>
                    </g>
                ))}

                {data.map((route, index) => {
                    const cy =
                        top + rowHeight * index + rowHeight / 2;

                    return (
                        <g key={route.route}>
                            <text
                                x={left - 12}
                                y={cy + 4}
                                fill="#CBD5E1"
                                fontSize={12}
                                textAnchor="end"
                            >
                                {route.route}
                            </text>

                            <line
                                x1={x(route.minimum)}
                                x2={x(route.maximum)}
                                y1={cy}
                                y2={cy}
                                stroke="#7DD3FC"
                                strokeWidth={2}
                            />

                            <line
                                x1={x(route.minimum)}
                                x2={x(route.minimum)}
                                y1={cy - 7}
                                y2={cy + 7}
                                stroke="#7DD3FC"
                                strokeWidth={2}
                            />

                            <line
                                x1={x(route.maximum)}
                                x2={x(route.maximum)}
                                y1={cy - 7}
                                y2={cy + 7}
                                stroke="#7DD3FC"
                                strokeWidth={2}
                            />

                            <rect
                                x={x(route.q1)}
                                y={cy - 10}
                                width={Math.max(
                                    3,
                                    x(route.q3) - x(route.q1)
                                )}
                                height={20}
                                fill="#818CF8"
                                fillOpacity={0.85}
                                stroke="#A5B4FC"
                                strokeWidth={1}
                                rx={3}
                            />

                            <line
                                x1={x(route.median)}
                                x2={x(route.median)}
                                y1={cy - 11}
                                y2={cy + 11}
                                stroke="#FFFFFF"
                                strokeWidth={2.5}
                            />

                            <circle
                                cx={x(route.median)}
                                cy={cy}
                                r={3}
                                fill="#FFFFFF"
                            />

                            <text
                                x={Math.min(
                                    width - 30,
                                    x(route.median) + 10
                                )}
                                y={cy - 13}
                                fill="#F8FAFC"
                                fontSize={10}
                                fontWeight={600}
                            >
                                {route.median.toFixed(1)}
                            </text>

                            <title>
                                {`Rank ${route.variabilityRank} - Route ${route.route}: ${route.routeName}
Minimum: ${route.minimum}
Q1: ${route.q1}
Median: ${route.median}
Q3: ${route.q3}
Maximum: ${route.maximum}
Average: ${route.average.toFixed(2)}
Coefficient of variation: ${route.variation.toFixed(2)}%`}
                            </title>
                        </g>
                    );
                })}

                <text
                    x={left + plotWidth / 2}
                    y={height - 4}
                    fill="#94A3B8"
                    fontSize={11}
                    textAnchor="middle"
                >
                    Scheduled departures per calendar day
                </text>
            </svg>
        </div>
    );
}

export function RouteVariabilityChart({
    showExploreLink = false,
}: RouteVariabilityChartProps) {
    const [dataset, setDataset] =
        React.useState<RouteVariabilityResponse | null>(null);

    const [dayType, setDayType] =
        React.useState<"weekday" | "weekend">("weekday");

    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        fetch("/data/route_variability_distribution.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error(
                        "Unable to load route variability data"
                    );
                }

                return response.json();
            })
            .then((result: RouteVariabilityResponse) => {
                setDataset(result);
            })
            .catch(() => {
                setError(true);
            });
    }, []);

    if (error) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Unable to load route variability data.
                </CardContent>
            </Card>
        );
    }

    if (!dataset) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Loading route variability data...
                </CardContent>
            </Card>
        );
    }

    const selectedRoutes = dataset[dayType];

    const chartData: ChartRoute[] = selectedRoutes
        .slice()
        .sort(
            (a, b) =>
                a.variability_rank - b.variability_rank
        )
        .map((route) => ({
            route: route.route_short_name,
            routeName: route.route_long_name,
            minimum: route.minimum,
            q1: route.q1,
            median: route.median,
            q3: route.q3,
            maximum: route.maximum,
            average: route.avg_daily_departures,
            variation: route.coefficient_of_variation,
            variabilityRank: route.variability_rank,
        }));

    return (
        <Card className="relative flex h-full flex-col border-white/5 bg-[#172A43]">
            <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <CardTitle className="text-base text-[#F8FAFC]">
                            Route Service Variability
                        </CardTitle>

                        <CardDescription className="text-[#94A3B8]">
                            Distribution of daily scheduled departures across routes
                        </CardDescription>
                    </div>

                    <div className="flex rounded-lg border border-white/10 bg-[#101B2D] p-1">
                        <button
                            onClick={() => setDayType("weekday")}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                                dayType === "weekday"
                                    ? "bg-[#7DD3FC] text-[#0B1220]"
                                    : "text-[#94A3B8] hover:text-white"
                            }`}
                        >
                            Weekdays
                        </button>

                        <button
                            onClick={() => setDayType("weekend")}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
                                dayType === "weekend"
                                    ? "bg-[#7DD3FC] text-[#0B1220]"
                                    : "text-[#94A3B8] hover:text-white"
                            }`}
                        >
                            Weekends
                        </button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="flex-1 pb-12">
                <BoxPlotChart data={chartData} />

                <div className="mt-3 flex flex-wrap gap-5 text-xs text-[#94A3B8]">
                    <span className="flex items-center gap-2">
                        <span className="h-3 w-5 rounded-sm bg-[#818CF8]" />
                        Q1-Q3 range
                    </span>

                    <span className="flex items-center gap-2">
                        <span className="h-0.5 w-5 bg-white" />
                        Median
                    </span>

                    <span className="flex items-center gap-2">
                        <span className="h-0.5 w-5 bg-[#7DD3FC]" />
                        Minimum-maximum
                    </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                    Showing the 10 most variable routes. The box represents
                    the interquartile range, the centre line represents
                    the median, and whiskers show the minimum and maximum
                    scheduled departures. This measures schedule variation,
                    not punctuality or reliability.
                </p>

                <p className="mt-2 text-xs text-[#64748B]">
                    {dayType === "weekday" ? 43 : 18} calendar days analysed.
                </p>
            </CardContent>

            {showExploreLink && (
                <Link
                    href="/service-variability"
                    aria-label="Explore Route Service Variability"
                    title="Explore Route Service Variability"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}
        </Card>
    );
}
