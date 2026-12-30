

"use client";

import { useState } from "react";
import {
    Activity,
    AlertCircle,
    BookOpen,
    CheckCircle2,
    Cloud,
    Database,
    HardDrive,
    RefreshCw,
    Server,
    ShieldCheck,
    Clock3,
    XCircle,
    Timer,
} from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";
import { StorageDistributionChart } from "@/components/dashboard/aws-health/storage-distribution-chart";
import { StorageSizeChart } from "@/components/dashboard/aws-health/storage-size-chart";

type Dataset = {
    dataset: string;
    status: string;
    file_size_bytes: number;
    last_modified: string;
};

type HealthResult = {
    project: string;
    check_type: string;
    generated_at: string;
    total_datasets: number;
    available_datasets: number;
    missing_or_error: number;
    overall_status: string;
    datasets: Dataset[];
};

function formatBytes(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Unknown";

    return date.toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
    });
}

function MetricCard({
    label,
    value,
    description,
    icon: Icon,
}: {
    label: string;
    value: string;
    description: string;
    icon: React.ElementType;
}) {
    return (
        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#94A3B8]">{label}</p>
                <Icon className="h-5 w-5 text-sky-300" />
            </div>
            <p className="mt-3 text-2xl font-semibold text-white sm:text-3xl">
                {value}
            </p>
            <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                {description}
            </p>
        </div>
    );
}

function SectionHeading({
    eyebrow,
    title,
    description,
}: {
    eyebrow: string;
    title: string;
    description: string;
}) {
    return (
        <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">
                {eyebrow}
            </p>
            <h2 className="text-xl font-semibold text-white sm:text-2xl">
                {title}
            </h2>
            <p className="max-w-3xl text-sm leading-6 text-[#94A3B8]">
                {description}
            </p>
        </div>
    );
}

export default function AWSHealthPage() {
    const [health, setHealth] = useState<HealthResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastChecked, setLastChecked] = useState<string | null>(null);

    async function runHealthCheck() {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/aws-health", {
                method: "GET",
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Unable to retrieve AWS health status."
                );
            }

            setHealth(result);
            setLastChecked(result.generated_at);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "An unexpected error occurred."
            );
        } finally {
            setLoading(false);
        }
    }

    const healthy = health?.overall_status === "HEALTHY";

    return (
        <AppShell>
            <div className="mx-auto w-full max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8">

                {/* Page heading */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-sky-300">
                            <Cloud className="h-4 w-4" />
                            Cloud infrastructure monitoring
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            AWS Health
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#94A3B8]">
                            Monitor the availability of CloudPulse analytical
                            datasets stored in Amazon S3 through an automated
                            serverless monitoring pipeline.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={runHealthCheck}
                        disabled={loading}
                        className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCw
                            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                        />
                        {loading ? "Refreshing..." : "Refresh Status"}
                    </button>
                </div>

                {/* Overall health */}
                <section className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                            <div
                                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl ${
                                    health
                                        ? healthy
                                            ? "bg-emerald-400/10"
                                            : "bg-amber-400/10"
                                        : "bg-sky-400/10"
                                }`}
                            >
                                {health ? (
                                    healthy ? (
                                        <CheckCircle2 className="h-7 w-7 text-emerald-300" />
                                    ) : (
                                        <AlertCircle className="h-7 w-7 text-amber-300" />
                                    )
                                ) : (
                                    <Activity className="h-7 w-7 text-sky-300" />
                                )}
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                                    Overall infrastructure status
                                </p>
                                <h2
                                    className={`mt-1 text-2xl font-bold ${
                                        health
                                            ? healthy
                                                ? "text-emerald-300"
                                                : "text-amber-300"
                                            : "text-white"
                                    }`}
                                >
                                    {health
                                        ? health.overall_status
                                        : "Not loaded yet"}
                                </h2>
                                <p className="mt-1 text-xs text-[#94A3B8]">
                                    {health
                                        ? `${health.available_datasets} of ${health.total_datasets} datasets available`
                                        : "Refresh to retrieve the latest health snapshot."}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-lg border border-white/5 bg-[#0B1729]/60 px-4 py-3">
                            <p className="text-[11px] uppercase tracking-wider text-[#64748B]">
                                Last health check
                            </p>
                            <p className="mt-1 text-sm font-medium text-white">
                                {lastChecked
                                    ? formatDate(lastChecked)
                                    : "No snapshot loaded"}
                            </p>
                        </div>
                    </div>

                    {loading && (
                        <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#0B1729]">
                            <div className="h-full w-1/2 animate-pulse rounded-full bg-sky-400" />
                        </div>
                    )}

                    {error && (
                        <div className="mt-5 flex items-start gap-3 rounded-lg border border-red-400/20 bg-red-400/5 p-4">
                            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-300" />
                            <div>
                                <p className="text-sm font-semibold text-red-300">
                                    Unable to retrieve health status
                                </p>
                                <p className="mt-1 text-sm text-[#CBD5E1]">
                                    {error}
                                </p>
                            </div>
                        </div>
                    )}
                </section>

                {/* Overview metrics */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard
                        label="Total datasets"
                        value={health ? String(health.total_datasets) : "5"}
                        description="Gold analytical datasets configured for monitoring."
                        icon={Database}
                    />
                    <MetricCard
                        label="Available datasets"
                        value={health ? String(health.available_datasets) : "—"}
                        description="Files successfully detected in the S3 Gold layer."
                        icon={CheckCircle2}
                    />
                    <MetricCard
                        label="Missing or errors"
                        value={health ? String(health.missing_or_error) : "—"}
                        description="Datasets unavailable or returning access errors."
                        icon={AlertCircle}
                    />
                    <MetricCard
                        label="AWS region"
                        value="Sydney"
                        description="Asia Pacific (Sydney) · ap-southeast-2"
                        icon={Server}
                    />
                </section>

                {/* Storage analytics */}
                <section className="space-y-5">
                    <SectionHeading
                        eyebrow="Storage analytics"
                        title="Gold layer storage insights"
                        description="Explore the storage footprint of your five Gold Parquet datasets using object metadata collected by the automated AWS health checker."
                    />

                    {health ? (
                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                            <StorageDistributionChart
                                datasets={health.datasets}
                            />
                            <StorageSizeChart
                                datasets={health.datasets}
                            />
                        </div>
                    ) : (
                        <div className="rounded-xl border border-white/5 bg-[#172A43] px-5 py-10 text-center">
                            <HardDrive className="mx-auto h-8 w-8 text-slate-500" />
                            <p className="mt-3 text-sm font-medium text-white">
                                Storage analytics not available yet
                            </p>
                            <p className="mt-1 text-xs text-[#94A3B8]">
                                Refresh status to load the latest S3 object sizes
                                and generate both charts.
                            </p>
                        </div>
                    )}
                </section>

                {/* Dataset inventory */}
                <section className="space-y-5">
                    <SectionHeading
                        eyebrow="S3 storage monitoring"
                        title="Gold dataset availability"
                        description="View the latest availability and metadata of the five expected Parquet objects in the private Amazon S3 Gold layer."
                    />

                    <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                        <div className="flex flex-col gap-2 border-b border-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <HardDrive className="h-5 w-5 text-sky-300" />
                                <div>
                                    <h3 className="font-semibold text-white">
                                        S3 Gold layer
                                    </h3>
                                    <p className="break-all text-xs text-[#94A3B8]">
                                        cloudpulse-data-lake-2026
                                    </p>
                                </div>
                            </div>

                            <span className="text-xs text-[#94A3B8]">
                                {health
                                    ? `${health.datasets.length} results returned`
                                    : "Waiting for health snapshot"}
                            </span>
                        </div>

                        {!health ? (
                            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                                <Database className="h-9 w-9 text-slate-500" />
                                <p className="mt-3 text-sm font-medium text-white">
                                    No health data retrieved yet
                                </p>
                                <p className="mt-1 text-xs text-[#94A3B8]">
                                    Select Refresh Status to retrieve the latest snapshot.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-white/5">
                                {health.datasets.map((dataset) => {
                                    const available = dataset.status === "AVAILABLE";

                                    return (
                                        <div
                                            key={dataset.dataset}
                                            className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center sm:px-5"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="rounded-lg bg-sky-400/10 p-2">
                                                    <Database className="h-4 w-4 text-sky-300" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="break-all font-mono text-sm font-medium text-sky-200">
                                                        {dataset.dataset}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[#64748B]">
                                                        Parquet dataset
                                                    </p>
                                                </div>
                                            </div>

                                            <div>
                                                <p className="text-xs font-semibold text-white">
                                                    {formatBytes(dataset.file_size_bytes)}
                                                </p>
                                                <p className="mt-1 text-[11px] text-[#64748B]">
                                                    File size
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2 sm:justify-end">
                                                {available ? (
                                                    <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                                                ) : (
                                                    <XCircle className="h-4 w-4 text-red-300" />
                                                )}
                                                <span
                                                    className={`text-xs font-semibold ${
                                                        available
                                                            ? "text-emerald-300"
                                                            : "text-red-300"
                                                    }`}
                                                >
                                                    {dataset.status}
                                                </span>
                                            </div>

                                            <div className="text-xs text-[#64748B] sm:col-span-3 sm:pl-11">
                                                Last modified: {formatDate(dataset.last_modified)}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>

                {/* AWS Glue Data Catalog */}
                <section className="space-y-5">
                    <SectionHeading
                        eyebrow="Metadata management"
                        title="AWS Glue Data Catalog"
                        description="CloudPulse uses AWS Glue Data Catalog to organise and maintain metadata for its five Gold analytical datasets stored in Amazon S3."
                    />

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-400/10">
                                    <BookOpen className="h-6 w-6 text-amber-300" />
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-white">
                                        Centralised analytical metadata
                                    </h3>
                                    <p className="mt-2 max-w-2xl text-sm leading-6 text-[#94A3B8]">
                                        The Glue Data Catalog provides a central
                                        metadata layer for CloudPulse Gold
                                        datasets. It records their table
                                        definitions, schemas and corresponding
                                        Amazon S3 locations.
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-lg border border-amber-400/10 bg-amber-400/5 px-4 py-3 lg:min-w-[220px]">
                                <p className="text-[11px] uppercase tracking-wider text-amber-300">
                                    Glue database
                                </p>
                                <p className="mt-2 break-all font-mono text-sm font-semibold text-white">
                                    cloudpulse_analytics
                                </p>
                                <p className="mt-1 text-xs text-[#94A3B8]">
                                    5 Gold catalogue tables
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="rounded-lg border border-white/5 bg-[#0B1729]/60 p-4">
                                <HardDrive className="h-5 w-5 text-sky-300" />
                                <h4 className="mt-3 text-sm font-semibold text-white">
                                    Amazon S3
                                </h4>
                                <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                                    Stores the actual Gold Parquet files in the
                                    CloudPulse data lake.
                                </p>
                            </div>

                            <div className="rounded-lg border border-white/5 bg-[#0B1729]/60 p-4">
                                <Database className="h-5 w-5 text-amber-300" />
                                <h4 className="mt-3 text-sm font-semibold text-white">
                                    Glue Data Catalog
                                </h4>
                                <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                                    Maintains table definitions, schema
                                    metadata and S3 storage locations.
                                </p>
                            </div>

                            <div className="rounded-lg border border-white/5 bg-[#0B1729]/60 p-4">
                                <Activity className="h-5 w-5 text-emerald-300" />
                                <h4 className="mt-3 text-sm font-semibold text-white">
                                    Five Gold tables
                                </h4>
                                <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                                    Provides a structured catalogue of the
                                    analytical datasets produced by the
                                    CloudPulse pipeline.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 rounded-lg border border-sky-400/10 bg-sky-400/5 p-4">
                            <div className="flex items-start gap-3">
                                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-sky-300" />
                                <div>
                                    <p className="text-sm font-semibold text-sky-200">
                                        Separate from infrastructure health monitoring
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-[#94A3B8]">
                                        AWS Glue manages analytical metadata,
                                        while the Lambda health checker
                                        independently verifies the availability
                                        and object metadata of the underlying
                                        Parquet files in S3. The current health
                                        checker does not query Glue or validate
                                        catalogue metadata.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Architecture */}
                <section className="space-y-5">
                    <SectionHeading
                        eyebrow="Monitoring architecture"
                        title="How the health monitoring works"
                        description="An automated serverless monitoring pipeline publishes health reports to private S3 storage, while the CloudPulse application retrieves the latest snapshot through a read-only API."
                    />

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {[
                            {
                                icon: Timer,
                                number: "01",
                                title: "Amazon EventBridge",
                                description: "Triggers the scheduled health check automatically every 15 minutes.",
                            },
                            {
                                icon: Activity,
                                number: "02",
                                title: "AWS Lambda",
                                description: "Checks the availability and metadata of five Gold Parquet objects using its restricted execution role.",
                            },
                            {
                                icon: HardDrive,
                                number: "03",
                                title: "Private Amazon S3",
                                description: "Stores the latest sanitised health report as health/health.json.",
                            },
                            {
                                icon: Cloud,
                                number: "04",
                                title: "CloudPulse API",
                                description: "Retrieves the latest snapshot through a read-only GET endpoint without invoking Lambda.",
                            },
                        ].map((step) => (
                            <div
                                key={step.number}
                                className="rounded-xl border border-white/5 bg-[#172A43] p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="rounded-lg bg-sky-400/10 p-2.5">
                                        <step.icon className="h-5 w-5 text-sky-300" />
                                    </div>
                                    <span className="font-mono text-xs text-[#64748B]">
                                        {step.number}
                                    </span>
                                </div>
                                <h3 className="mt-4 font-semibold text-white">
                                    {step.title}
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-[#94A3B8]">
                                    {step.description}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Monitoring scope */}
                <section className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                    <div className="flex items-center gap-3">
                        <ShieldCheck className="h-5 w-5 text-sky-300" />
                        <h3 className="font-semibold text-white">
                            Monitoring scope and limitations
                        </h3>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                                Checks performed
                            </p>
                            <ul className="mt-3 space-y-2 text-sm text-[#CBD5E1]">
                                <li>• S3 object availability</li>
                                <li>• Object accessibility using Lambda permissions</li>
                                <li>• File size and last-modified metadata</li>
                                <li>• Overall dataset availability status</li>
                                <li>• Automated checks every 15 minutes</li>
                                <li>• Health snapshot publication to private S3</li>
                            </ul>
                        </div>

                        <div>
                            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                                Not currently checked
                            </p>
                            <ul className="mt-3 space-y-2 text-sm text-[#CBD5E1]">
                                <li>• Parquet file contents or schema validity</li>
                                <li>• Data accuracy and freshness against source data</li>
                                <li>• Real-time transport operations</li>
                                <li>• Automated recovery or remediation</li>
                                <li>• Actual pipeline execution success</li>
                                <li>• Glue Data Catalog metadata or table validity</li>
                            </ul>
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <div className="border-t border-white/5 pt-5">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-xs leading-5 text-[#64748B]">
                            CloudPulse infrastructure monitoring · Amazon S3 · AWS Glue · AWS Lambda · EventBridge
                        </p>
                        <p className="flex items-center gap-2 text-xs text-[#64748B]">
                            <Clock3 className="h-3.5 w-3.5" />
                            Scheduled checks every 15 minutes
                        </p>
                    </div>
                </div>

            </div>
        </AppShell>
    );
}
