
"use client";

import {
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    } from "recharts";

    import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
    } from "@/components/ui/card";

    export type StorageDataset = {
    dataset: string;
    status: string;
    file_size_bytes: number;
    last_modified: string;
    };

    type StorageDistributionChartProps = {
    datasets: StorageDataset[];
    };

    const COLORS = [
    "#7DD3FC",
    "#38BDF8",
    "#0EA5E9",
    "#0284C7",
    "#0369A1",
    ];

    function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    export function StorageDistributionChart({
    datasets,
    }: StorageDistributionChartProps) {
    const chartData = datasets
        .filter((item) => item.file_size_bytes > 0)
        .map((item) => ({
        name: item.dataset.replaceAll("_", " "),
        size: item.file_size_bytes,
        }));

    const totalBytes = chartData.reduce((total, item) => total + item.size, 0);

    return (
        <Card className="h-full border-white/5 bg-[#172A43]">
        <CardHeader>
            <CardTitle className="text-white">Storage Distribution</CardTitle>
            <CardDescription className="text-slate-400">
            Gold dataset storage by Parquet file size
            </CardDescription>
        </CardHeader>

        <CardContent>
            {chartData.length === 0 ? (
            <div className="flex h-[260px] items-center justify-center text-sm text-slate-400">
                No storage data available. Run an AWS health check.
            </div>
            ) : (
            <>
                <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <Pie
                        data={chartData}
                        dataKey="size"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={68}
                        outerRadius={100}
                        paddingAngle={3}
                        stroke="none"
                    >
                        {chartData.map((entry, index) => (
                        <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                        />
                        ))}
                    </Pie>

                    <Tooltip
                        formatter={(value) => formatBytes(Number(value))}
                        contentStyle={{
                        backgroundColor: "#101B2D",
                        border: "1px solid #334155",
                        borderRadius: "8px",
                        color: "#FFFFFF",
                        }}
                        itemStyle={{ color: "#E2E8F0" }}
                    />
                    </PieChart>
                </ResponsiveContainer>
                </div>

                <div className="mb-4 text-center">
                <p className="text-xs uppercase tracking-wider text-slate-400">
                    Total Gold Storage
                </p>
                <p className="text-2xl font-semibold text-white">
                    {formatBytes(totalBytes)}
                </p>
                </div>

                <div className="space-y-3">
                {chartData.map((item, index) => {
                    const percentage =
                    totalBytes > 0 ? (item.size / totalBytes) * 100 : 0;

                    return (
                    <div
                        key={item.name}
                        className="flex items-center justify-between gap-3 text-sm"
                    >
                        <div className="flex min-w-0 items-center gap-2">
                        <span
                            className="h-2.5 w-2.5 shrink-0 rounded-sm"
                            style={{
                            backgroundColor: COLORS[index % COLORS.length],
                            }}
                        />
                        <span className="truncate capitalize text-slate-300">
                            {item.name}
                        </span>
                        </div>

                        <div className="shrink-0 text-right">
                        <span className="text-white">
                            {formatBytes(item.size)}
                        </span>
                        <span className="ml-2 text-xs text-slate-400">
                            {percentage.toFixed(1)}%
                        </span>
                        </div>
                    </div>
                    );
                })}
                </div>
            </>
            )}
        </CardContent>
        </Card>
    );
}
