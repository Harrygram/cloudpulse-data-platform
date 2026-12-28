
"use client";

import React from "react";

type OverviewResponse = {
    metrics: {
        total_departures: number;
        total_routes: number;
        total_stops: number;
        operating_dates: number;
        coverage_start: string;
        coverage_end: string;
    };
    metadata: {
        dataset: string;
        source: string;
        metric_scope: string;
    };
    };

    export function OverviewMetrics() {
    const [dataset, setDataset] =
        React.useState<OverviewResponse | null>(null);

    const [error, setError] = React.useState(false);

    React.useEffect(() => {
        fetch("/data/overview.json")
        .then((response) => {
            if (!response.ok) {
            throw new Error("Unable to load overview metrics");
            }

            return response.json();
        })
        .then((result: OverviewResponse) => setDataset(result))
        .catch(() => setError(true));
    }, []);

    if (error) {
        return (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <div className="col-span-2 rounded-xl border border-white/5 bg-[#172A43] p-5 text-sm text-red-300 xl:col-span-4">
            Unable to load overview metrics.
            </div>
        </div>
        );
    }

    if (!dataset) {
        return (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
            <div
                key={index}
                className="min-w-0 animate-pulse rounded-xl border border-white/5 bg-[#172A43] p-5"
            >
                <div className="h-4 w-28 rounded bg-white/10" />
                <div className="mt-4 h-7 w-24 rounded bg-white/10" />
                <div className="mt-3 h-3 w-32 rounded bg-white/10" />
            </div>
            ))}
        </div>
        );
    }

    const metrics = dataset.metrics;

    const formatDate = (value: string) => {
        const [year, month, day] = value.split("T")[0].split("-").map(Number);

        return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString(
        "en-AU",
        {
            day: "numeric",
            month: "short",
            year: "numeric",
            timeZone: "UTC",
        }
        );
    };

    const cards = [
        {
        label: "Scheduled departures",
        value: metrics.total_departures.toLocaleString("en-AU"),
        detail: "Across the feed period",
        },
        {
        label: "Routes",
        value: metrics.total_routes.toLocaleString("en-AU"),
        detail: "Across the network",
        },
        {
        label: "Stops",
        value: metrics.total_stops.toLocaleString("en-AU"),
        detail: "Excluding stations",
        },
        {
        label: "Operating dates",
        value: metrics.operating_dates.toLocaleString("en-AU"),
        detail: `${formatDate(metrics.coverage_start)} to ${formatDate(metrics.coverage_end)}`,
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map((metric) => (
            <div
            key={metric.label}
            className="min-w-0 rounded-xl border border-white/5 bg-[#172A43] p-3 sm:p-5"
            >
            <p className="text-xs leading-5 text-muted-foreground sm:text-sm">
                {metric.label}
            </p>

            <p className="mt-2 break-words text-xl font-bold text-foreground sm:text-2xl">
                {metric.value}
            </p>

            <p className="mt-1 text-[11px] leading-5 text-muted-foreground sm:text-xs">
                {metric.detail}
            </p>
            </div>
        ))}
        </div>
    );
}
