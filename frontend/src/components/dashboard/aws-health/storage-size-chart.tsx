
"use client";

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

    import type { StorageDataset } from "./storage-distribution-chart";

    type StorageSizeChartProps = {
    datasets: StorageDataset[];
    };

    function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    const LABELS: Record<string, string> = {
    route_summary: "Route summary",
    stop_summary: "Stop summary",
    route_hourly_frequency: "Hourly frequency",
    route_daily_frequency: "Daily frequency",
    route_consistency: "Route consistency",
    };

    export function StorageSizeChart({ datasets }: StorageSizeChartProps) {
    const chartData = datasets
        .filter((item) => item.file_size_bytes >= 0)
        .map((item) => ({
        name: LABELS[item.dataset] ?? item.dataset.replaceAll("_", " "),
        size: item.file_size_bytes,
        }))
        .sort((a, b) => a.size - b.size);

    const largestSize = Math.max(...chartData.map((item) => item.size), 0);

    const totalBytes = chartData.reduce(
        (total, item) => total + item.size,
        0
    );

    const largestDataset = chartData[chartData.length - 1];

    const largestPercentage =
        totalBytes > 0 && largestDataset
        ? ((largestDataset.size / totalBytes) * 100).toFixed(1)
        : "0.0";

    return (
        <Card className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden border-white/5 bg-[#172A43]">
        <CardHeader className="shrink-0 pb-2">
            <CardTitle className="text-white">
            Dataset Storage Size
            </CardTitle>
            <CardDescription className="text-slate-400">
            S3 Gold Parquet object sizes
            </CardDescription>
        </CardHeader>

        <CardContent className="flex min-h-0 min-w-0 flex-1 flex-col pb-6">
            {chartData.length === 0 ? (
            <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
                No storage data available. Run an AWS health check.
            </div>
            ) : (
            <>
                <div className="min-h-[220px] min-w-0 flex-1 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                    data={chartData}
                    layout="vertical"
                    barCategoryGap="22%"
                    margin={{
                        top: 12,
                        right: 20,
                        left: 4,
                        bottom: 12,
                    }}
                    >
                    <CartesianGrid
                        stroke="#334155"
                        strokeDasharray="3 3"
                        horizontal={false}
                    />

                    <XAxis
                        type="number"
                        domain={[0, largestSize * 1.12 || 1]}
                        tickFormatter={(value) => formatBytes(Number(value))}
                        tick={{ fill: "#94A3B8", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickMargin={10}
                    />

                    <YAxis
                        type="category"
                        dataKey="name"
                        width={125}
                        interval={0}
                        tick={{ fill: "#CBD5E1", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickMargin={8}
                    />

                    <Tooltip
                        formatter={(value) => [
                        formatBytes(Number(value)),
                        "File size",
                        ]}
                        contentStyle={{
                        backgroundColor: "#101B2D",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                        }}
                        itemStyle={{ color: "#E2E8F0" }}
                        cursor={{
                        fill: "#334155",
                        opacity: 0.25,
                        }}
                    />

                    <Bar
                        dataKey="size"
                        name="File size"
                        fill="#7DD3FC"
                        radius={[0, 6, 6, 0]}
                        barSize={30}
                        maxBarSize={38}
                    />
                    </BarChart>
                </ResponsiveContainer>
                </div>

                <div className="mt-4 shrink-0 border-t border-white/10 pt-4">
                <div className="flex items-center justify-between gap-3">
                    <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                        Storage insight
                    </p>
                    <p className="mt-1 text-sm font-semibold text-white">
                        {largestDataset?.name ?? "No dataset"}
                    </p>
                    </div>

                    <div className="text-right">
                    <p className="text-lg font-semibold text-sky-300">
                        {largestPercentage}%
                    </p>
                    <p className="text-xs text-slate-400">
                        of total storage
                    </p>
                    </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                    {largestDataset
                    ? `${largestDataset.name} is the largest Gold-layer dataset, occupying ${formatBytes(largestDataset.size)} of ${formatBytes(totalBytes)} total S3 storage. This comparison helps identify which analytical datasets contribute most to the storage footprint.`
                    : "Storage information is currently unavailable."}
                </p>
                </div>
            </>
            )}
        </CardContent>
        </Card>
    );
}
