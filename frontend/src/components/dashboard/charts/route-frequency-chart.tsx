
"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

type RouteFrequencyData = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    active_operating_days: number;
    avg_daily_departures: number;
    total_scheduled_departures: number;
};

type RouteFrequencyResponse = {
    metadata: {
        title: string;
        description: string;
        unit: string;
        minimum_active_days: number;
        routes_displayed: number;
    };
    data: RouteFrequencyData[];
};

type RouteFrequencyChartProps = {
    showExploreLink?: boolean;
};

export function RouteFrequencyChart({
    showExploreLink = false,
}: RouteFrequencyChartProps) {
    const [dataset, setDataset] =
        React.useState<RouteFrequencyResponse | null>(null);

    const [error, setError] = React.useState<string | null>(null);

    React.useEffect(() => {
        fetch("/data/route_frequency.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                return response.json();
            })
            .then((result: RouteFrequencyResponse) => {
                if (!Array.isArray(result.data) || result.data.length === 0) {
                    throw new Error("No route frequency records found");
                }

                setDataset(result);
            })
            .catch((err: Error) => setError(err.message));
    }, []);

    if (error) {
        return (
            <Card className="flex h-full flex-col border-white/5 bg-[#172A43]">
                <CardContent className="p-6 text-sm text-red-300">
                    Unable to load route frequency data: {error}
                </CardContent>
            </Card>
        );
    }

    if (!dataset) {
        return (
            <Card className="flex h-full flex-col border-white/5 bg-[#172A43]">
                <CardContent className="p-6 text-sm text-[#94A3B8]">
                    Loading route frequency data...
                </CardContent>
            </Card>
        );
    }

    const chartData = dataset.data.slice(0, 10);

    return (
        <Card className="relative flex h-full min-h-0 flex-col border-white/5 bg-[#172A43]">
            {showExploreLink && (
                <Link
                    href="/route-analytics"
                    aria-label="Explore Route Frequency"
                    title="Explore Route Frequency"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}

            <CardHeader className="shrink-0">
                <CardTitle className="text-base text-[#F8FAFC]">
                    Route Frequency
                </CardTitle>

                <CardDescription className="text-[#94A3B8]">
                    Top 10 routes by average scheduled departures per active day
                </CardDescription>
            </CardHeader>

            <CardContent className="flex min-h-0 flex-1 flex-col">
                <div className="min-h-[300px] min-w-0 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            layout="vertical"
                            margin={{ top: 8, right: 25, left: 10, bottom: 8 }}
                            barCategoryGap="22%"
                        >
                            <CartesianGrid
                                stroke="#334155"
                                strokeDasharray="3 3"
                                horizontal={false}
                            />

                            <XAxis
                                type="number"
                                tick={{ fill: "#94A3B8", fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                            />

                            <YAxis
                                type="category"
                                dataKey="route_short_name"
                                tick={{ fill: "#CBD5E1", fontSize: 12 }}
                                tickLine={false}
                                axisLine={false}
                                width={45}
                            />

                            <Tooltip
                                cursor={{ fill: "rgba(125, 211, 252, 0.08)" }}
                                contentStyle={{
                                    backgroundColor: "#101B2D",
                                    border: "1px solid #334155",
                                    borderRadius: "8px",
                                    color: "#F8FAFC",
                                }}
                                formatter={(value) => [
                                    Number(value).toFixed(2),
                                    "Departures/day",
                                ]}
                                labelFormatter={(label, payload) => {
                                    const route = payload?.[0]?.payload as
                                        | RouteFrequencyData
                                        | undefined;

                                    return route
                                        ? `${label} - ${route.route_long_name}`
                                        : label;
                                }}
                            />

                            <Bar
                                dataKey="avg_daily_departures"
                                name="Average departures"
                                fill="#7DD3FC"
                                radius={[0, 5, 5, 0]}
                                barSize={24}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <p className="mt-3 shrink-0 text-xs leading-5 text-[#94A3B8]">
                    Ranking the top 10 busiest routes by average scheduled departures
                    per active operating day. The full dataset contains{" "}
                    <span className="font-medium text-[#CBD5E1]">
                        {dataset.metadata.routes_displayed} routes
                    </span>
                    , filtered to include only routes operating on at least{" "}
                    <span className="font-medium text-[#CBD5E1]">
                        {dataset.metadata.minimum_active_days} days
                    </span>
                    . Higher values indicate more frequent scheduled service throughout
                    the operating period. Hover over each bar to explore the route's
                    full name and average daily departure frequency.
                </p>
            </CardContent>
        </Card>
    );
}

