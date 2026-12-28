

"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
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

type HourlyServiceData = {
    service_hour: number;
    service_hour_label: string;
    avg_weekday_departures: number;
    avg_weekend_departures: number;
};

type HourlyServiceResponse = {
    metadata: {
        title: string;
        description: string;
        unit: string;
        weekday_dates: number;
        weekend_dates: number;
        service_hour_note: string;
    };
    data: HourlyServiceData[];
};

type HourlyServiceChartProps = {
    showExploreLink?: boolean;
};

export function HourlyServiceChart({
    showExploreLink = false,
}: HourlyServiceChartProps) {
    const [dataset, setDataset] =
        React.useState<HourlyServiceResponse | null>(null);

    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        fetch("/data/hourly_service_patterns.json")
            .then((response) => {
                if (!response.ok) {
                    throw new Error("Unable to load chart data");
                }

                return response.json();
            })
            .then((result: HourlyServiceResponse) => setDataset(result))
            .catch(() => setError(true));
    }, []);

    if (error) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Unable to load hourly service data.
                </CardContent>
            </Card>
        );
    }

    if (!dataset) {
        return (
            <Card>
                <CardContent className="p-6 text-sm text-muted-foreground">
                    Loading hourly service data...
                </CardContent>
            </Card>
        );
    }

    return (
        <Card className="relative flex h-full flex-col border-white/5 bg-[#172A43]">
            {showExploreLink && (
                <Link
                    href="/service-patterns"
                    aria-label="Explore Hourly Service Patterns"
                    title="Explore Hourly Service Patterns"
                    className="absolute bottom-3 right-3 z-20 flex size-8 items-center justify-center rounded-full text-muted-foreground/50 transition-all duration-200 hover:bg-white/5 hover:text-primary"
                >
                    <ArrowUpRight size={19} />
                </Link>
            )}

            <CardHeader>
                <CardTitle className="text-base text-[#F8FAFC]">
                    Hourly Service Patterns
                </CardTitle>

                <CardDescription className="text-[#94A3B8]">
                    Average scheduled departures across weekdays and weekends
                </CardDescription>
            </CardHeader>

            <CardContent className="flex-1">
                <div className="h-[340px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                            data={dataset.data}
                            margin={{ top: 10, right: 16, left: 0, bottom: 5 }}
                        >
                            <CartesianGrid
                                stroke="#334155"
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="service_hour_label"
                                tick={{ fill: "#94A3B8", fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                interval={2}
                            />

                            <YAxis
                                tick={{ fill: "#94A3B8", fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                width={45}
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "#101B2D",
                                    border: "1px solid #334155",
                                    borderRadius: "8px",
                                    color: "#F8FAFC",
                                }}
                                labelStyle={{ color: "#CBD5E1" }}
                                formatter={(value) => [
                                    Number(value).toFixed(2),
                                    "Departures/day",
                                ]}
                            />

                            <Legend
                                wrapperStyle={{
                                    color: "#CBD5E1",
                                    fontSize: "12px",
                                }}
                            />

                            <Line
                                type="monotone"
                                dataKey="avg_weekday_departures"
                                name="Weekday"
                                stroke="#7DD3FC"
                                strokeWidth={2.5}
                                dot={false}
                                activeDot={{ r: 5 }}
                            />

                            <Line
                                type="monotone"
                                dataKey="avg_weekend_departures"
                                name="Weekend"
                                stroke="#818CF8"
                                strokeWidth={2.5}
                                dot={false}
                                activeDot={{ r: 5 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <p className="mt-3 text-xs leading-5 text-[#94A3B8]">
                    Based on {dataset.metadata.weekday_dates} weekdays and{" "}
                    {dataset.metadata.weekend_dates} weekend dates. Hours 24–29
                    represent extended GTFS service hours after midnight.
                </p>
            </CardContent>
        </Card>
    );
}
