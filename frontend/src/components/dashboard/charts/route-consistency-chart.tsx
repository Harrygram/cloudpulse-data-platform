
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

type RouteConsistencyData = {
    route_id: string;
    route_short_name: string;
    route_long_name: string;
    day_type: string;
    total_calendar_days: number;
    active_days: number;
    avg_daily_departures: number;
    coefficient_of_variation: number;
    consistency_rank: number;
};

type RouteConsistencyResponse = {
    metadata: {
        title: string;
        description: string;
        weekday_calendar_days: number;
        weekend_calendar_days: number;
    };
    weekday_all_routes: RouteConsistencyData[];
};

type VariationBand = {
    band: string;
    description: string;
    min: number;
    max: number;
    routeCount: number;
};

type RouteConsistencyChartProps = {
    showExploreLink?: boolean;
};

const VARIATION_BANDS = [
    { band: "0%", description: "No variation", min: 0, max: 0 },
    { band: "0–5%", description: "Very low", min: 0, max: 5 },
    { band: "5–10%", description: "Low", min: 5, max: 10 },
    { band: "10–20%", description: "Moderate", min: 10, max: 20 },
    { band: "20–40%", description: "High", min: 20, max: 40 },
    { band: ">40%", description: "Very high", min: 40, max: Infinity },
];

function calculateMedian(values: number[]) {
    if (values.length === 0) return 0;

    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);

    if (sorted.length % 2 === 0) {
        return (sorted[middle - 1] + sorted[middle]) / 2;
    }

    return sorted[middle];
}

export function RouteConsistencyChart({
    showExploreLink = false,
}: RouteConsistencyChartProps) {
    const [dataset, setDataset] =
        React.useState<RouteConsistencyResponse | null>(null);

    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        fetch("/data/route_consistency.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load route consistency data");
                }

                return response.json();
            })
            .then((result: RouteConsistencyResponse) => setDataset(result))
            .catch(() => setError(true));
    }, []);

    if (error) {
        return (
            <Card className="flex h-full flex-col border-white/5 bg-[#172A43]">
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Unable to load route consistency data.
                </CardContent>
            </Card>
        );
    }

    if (!dataset) {
        return (
            <Card className="flex h-full flex-col border-white/5 bg-[#172A43]">
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Loading route consistency data...
                </CardContent>
            </Card>
        );
    }

    const routes = dataset.weekday_all_routes.filter(
        (route) =>
            Number.isFinite(route.coefficient_of_variation) &&
            route.coefficient_of_variation >= 0
    );

    const chartData: VariationBand[] = VARIATION_BANDS.map(
        (band, index) => {
            const routeCount = routes.filter((route) => {
                const cv = route.coefficient_of_variation;

                if (index === 0) return cv === 0;
                if (index === 1) return cv > 0 && cv <= 5;
                if (index === 2) return cv > 5 && cv <= 10;
                if (index === 3) return cv > 10 && cv <= 20;
                if (index === 4) return cv > 20 && cv <= 40;

                return cv > 40;
            }).length;

            return {
                ...band,
                routeCount,
            };
        }
    );

    const medianCV = calculateMedian(
        routes.map((route) => route.coefficient_of_variation)
    );

    const largestBandCount = Math.max(
        0,
        ...chartData.map((band) => band.routeCount)
    );

    const mostCommonBands = chartData.filter(
        (band) => band.routeCount === largestBandCount
    );

    const mostCommonBand =
        mostCommonBands.length === 1
            ? mostCommonBands[0].band
            : "Multiple";

    const totalRoutesInBands = chartData.reduce(
        (total, band) => total + band.routeCount,
        0
    );

    const maxCount = Math.max(
        1,
        ...chartData.map((band) => band.routeCount)
    );

    return (
        <Card className="relative flex h-full flex-col border-white/5 bg-[#172A43]">
            <CardHeader className="shrink-0">
                <CardTitle className="text-base text-[#F8FAFC]">
                    Route Service Consistency
                </CardTitle>

                <CardDescription className="text-[#94A3B8]">
                    Distribution of weekday routes by schedule variation
                </CardDescription>
            </CardHeader>

            <CardContent className="flex min-h-0 flex-1 flex-col pb-12">
                <div className="mb-3 grid shrink-0 grid-cols-3 gap-2">
                    <div className="rounded-lg bg-[#1E3552] p-2">
                        <p className="text-[10px] text-[#94A3B8]">
                            Routes analysed
                        </p>
                        <p className="mt-1 text-lg font-semibold text-[#F8FAFC]">
                            {totalRoutesInBands}
                        </p>
                    </div>

                    <div className="rounded-lg bg-[#1E3552] p-2">
                        <p className="text-[10px] text-[#94A3B8]">
                            Median CV
                        </p>
                        <p className="mt-1 text-lg font-semibold text-[#F8FAFC]">
                            {medianCV.toFixed(2)}%
                        </p>
                    </div>

                    <div className="rounded-lg bg-[#1E3552] p-2">
                        <p className="text-[10px] text-[#94A3B8]">
                            Most common band
                        </p>
                        <p className="mt-1 text-lg font-semibold text-[#F8FAFC]">
                            {mostCommonBand}
                        </p>
                    </div>
                </div>

                <div className="min-h-[220px] w-full flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={chartData}
                            margin={{
                                top: 10,
                                right: 8,
                                left: -18,
                                bottom: 5,
                            }}
                            barCategoryGap="22%"
                        >
                            <CartesianGrid
                                stroke="#334155"
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="band"
                                tick={{
                                    fill: "#CBD5E1",
                                    fontSize: 10,
                                }}
                                tickLine={false}
                                axisLine={false}
                                interval={0}
                            />

                            <YAxis
                                type="number"
                                domain={[0, Math.ceil(maxCount * 1.2)]}
                                allowDecimals={false}
                                tick={{
                                    fill: "#94A3B8",
                                    fontSize: 10,
                                }}
                                tickLine={false}
                                axisLine={false}
                                width={38}
                            />

                            <Tooltip
                                cursor={{
                                    fill: "rgba(125, 211, 252, 0.08)",
                                }}
                                contentStyle={{
                                    backgroundColor: "#101B2D",
                                    border: "1px solid #334155",
                                    borderRadius: "8px",
                                    color: "#F8FAFC",
                                }}
                                formatter={(value) => [
                                    `${Number(value)} routes`,
                                    "Route count",
                                ]}
                                labelFormatter={(label, payload) => {
                                    const band = payload?.[0]?.payload;

                                    return band
                                        ? `${label} - ${band.description}`
                                        : label;
                                }}
                            />

                            <Bar
                                dataKey="routeCount"
                                name="Route count"
                                fill="#7DD3FC"
                                radius={[5, 5, 0, 0]}
                                maxBarSize={38}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <p className="mt-3 shrink-0 text-xs leading-5 text-[#94A3B8]">
                    Coefficient of variation (CV) measures the relative
                    variation in daily scheduled departures. Lower CV means
                    more consistent weekday service. Based on{" "}
                    {dataset.metadata.weekday_calendar_days} weekdays.
                </p>
            </CardContent>

            {showExploreLink && (
                <Link
                    href="/service-consistency"
                    aria-label="Explore Route Service Consistency"
                    title="Explore Route Service Consistency"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}
        </Card>
    );
}
