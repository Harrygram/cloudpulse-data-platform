import {
    Activity,
    ArrowDown,
    CheckCircle2,
    Clock3,
    Code2,
    Database,
    FileArchive,
    HardDrive,
    Layers3,
    ShieldCheck,
    Table2,
    Workflow,
    BookOpen,
} from "lucide-react";

import { AppShell } from "@/components/dashboard/app-shell";

const pipelineStages = [
    {
        number: "01",
        name: "Bronze",
        subtitle: "Raw data ingestion",
        status: "Completed",
        color: "sky",
        description:
            "Extracts the original GTFS text files from the source archive and converts them into columnar Parquet datasets.",
        implementation: "src/transformation/bronze.py",
        operations: [
            "Reads GTFS files directly from the ZIP archive.",
            "Processes CSV records in 250,000-row chunks.",
            "Preserves source values as strings.",
            "Writes Parquet files using Snappy compression.",
        ],
        output: "9 Parquet tables",
        technology: "Pandas · PyArrow · Parquet",
    },
    {
        number: "02",
        name: "Silver",
        subtitle: "Data cleaning and standardisation",
        status: "Completed",
        color: "cyan",
        description:
            "Transforms the ingested datasets into structured, typed and analysis-ready tables using DuckDB SQL.",
        implementation: "src/transformation/silver.py",
        operations: [
            "Casts numeric and Boolean fields into appropriate types.",
            "Converts GTFS date strings into SQL DATE values.",
            "Converts arrival and departure times into seconds.",
            "Writes standardised Parquet files using ZSTD compression.",
        ],
        output: "9 Parquet tables",
        technology: "DuckDB · SQL · Parquet",
    },
    {
        number: "03",
        name: "Gold",
        subtitle: "Analytical data modelling",
        status: "Completed",
        color: "indigo",
        description:
            "Combines the cleaned datasets and builds aggregated outputs for route, stop and service-frequency analysis.",
        implementation: "src/transformation/gold.py",
        operations: [
            "Joins routes, trips, stops and stop-time records.",
            "Builds route and stop summary datasets.",
            "Aggregates hourly and daily scheduled departures.",
            "Calculates route service consistency metrics.",
        ],
        output: "5 analytical Parquet datasets",
        technology: "DuckDB · SQL · Aggregations",
    },
];

const outputFiles = [
    {
        name: "route_summary.parquet",
        description: "Route-level trip, service and shape summaries.",
        rows: "1,922",
    },
    {
        name: "stop_summary.parquet",
        description: "Stop visits, distinct routes and trip coverage.",
        rows: "17,279",
    },
    {
        name: "route_hourly_frequency.parquet",
        description: "Scheduled departures grouped by route and hour.",
        rows: "8,861",
    },
    {
        name: "route_daily_frequency.parquet",
        description: "Daily route frequency across active service dates.",
        rows: "349,129",
    },
    {
        name: "route_consistency.parquet",
        description: "Weekday and weekend service consistency metrics.",
        rows: "Generated",
    },
];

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
        <div className="min-w-0 rounded-xl border border-white/5 bg-[#172A43] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-[#94A3B8]">{label}</p>
                <Icon className="h-5 w-5 shrink-0 text-sky-300" />
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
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

function StageCard({
    stage,
}: {
    stage: (typeof pipelineStages)[number];
}) {
    return (
        <div className="flex h-full min-w-0 flex-col rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-400/10 text-sm font-bold text-sky-300">
                        {stage.number}
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">
                            {stage.name}
                        </h3>
                        <p className="text-xs text-[#94A3B8]">{stage.subtitle}</p>
                    </div>
                </div>

                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {stage.status}
                </span>
            </div>

            <p className="mt-5 text-sm leading-6 text-[#CBD5E1]">
                {stage.description}
            </p>

            <div className="mt-5 rounded-lg border border-white/5 bg-[#0B1729]/60 p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                    Implementation
                </p>
                <p className="mt-1 break-all font-mono text-xs text-sky-200">
                    {stage.implementation}
                </p>
            </div>

            <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Processing operations
                </p>
                <ul className="mt-3 space-y-3">
                    {stage.operations.map((operation) => (
                        <li key={operation} className="flex items-start gap-2.5">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
                            <span className="text-sm leading-5 text-[#CBD5E1]">
                                {operation}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="mt-auto pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4">
                    <div>
                        <p className="text-[11px] uppercase tracking-wider text-[#64748B]">
                            Output
                        </p>
                        <p className="mt-1 text-sm font-semibold text-white">
                            {stage.output}
                        </p>
                    </div>
                    <div className="text-right">
                        <p className="text-[11px] uppercase tracking-wider text-[#64748B]">
                            Technology
                        </p>
                        <p className="mt-1 text-xs text-[#94A3B8]">
                            {stage.technology}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function DataPipelinePage() {
    return (
        <AppShell>
            <div className="mx-auto w-full max-w-[1600px] space-y-8 px-4 py-6 sm:px-6 lg:px-8">
                {/* Page heading */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-sky-300">
                            <Workflow className="h-4 w-4" />
                            Platform architecture
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                            Data Pipeline
                        </h1>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#94A3B8]">
                            Explore how CloudPulse ingests, transforms, validates and
                            prepares South East Queensland public transport data for
                            analytical reporting.
                        </p>
                    </div>

                    <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-medium text-emerald-300">
                        <CheckCircle2 className="h-4 w-4" />
                        Pipeline execution completed
                    </div>
                </div>

                {/* Overview metrics */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <MetricCard
                        label="Source dataset"
                        value="53.9 MB"
                        description="SEQ GTFS compressed source archive."
                        icon={FileArchive}
                    />
                    <MetricCard
                        label="Data layers"
                        value="3"
                        description="Bronze, Silver and Gold processing architecture."
                        icon={Layers3}
                    />
                    <MetricCard
                        label="Parquet outputs"
                        value="23"
                        description="9 Bronze, 9 Silver and 5 Gold datasets."
                        icon={Database}
                    />
                    <MetricCard
                        label="Scheduled departures"
                        value="1.09M"
                        description="Departures represented in the daily frequency dataset."
                        icon={Activity}
                    />
                </section>

                {/* Pipeline flow */}
                <section className="space-y-5">
                    <SectionHeading
                        eyebrow="Processing architecture"
                        title="End-to-end data flow"
                        description="A layered processing architecture that separates source ingestion, data standardisation and analytical modelling."
                    />

                    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
                        {pipelineStages.map((stage, index) => (
                            <div key={stage.number} className="relative min-w-0">
                                <StageCard stage={stage} />
                                {index < pipelineStages.length - 1 && (
                                    <div className="absolute -bottom-7 left-1/2 z-10 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full border border-white/10 bg-[#0B1729] text-sky-300 xl:-right-7 xl:-top-5 xl:left-auto xl:bottom-auto xl:translate-x-0">
                                        <ArrowDown className="h-5 w-5 xl:-rotate-90" />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Validation */}
                <section className="space-y-5">
                    <SectionHeading
                        eyebrow="Data quality assurance"
                        title="Validation and integrity checks"
                        description="Dedicated validation modules assess the quality of the ingested, transformed and aggregated datasets."
                    />

                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-emerald-400/10 p-2.5">
                                    <ShieldCheck className="h-5 w-5 text-emerald-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white">
                                        Validation results
                                    </h3>
                                    <p className="text-xs text-[#94A3B8]">
                                        Latest recorded successful validation run
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 grid grid-cols-2 gap-3">
                                {[
                                    ["Bronze validation", "PASS"],
                                    ["Silver validation", "PASS"],
                                    ["Gold validation", "PASS"],
                                    ["Gold reconciliation", "PASS"],
                                ].map(([label, result]) => (
                                    <div
                                        key={label}
                                        className="rounded-lg border border-emerald-400/10 bg-emerald-400/5 p-3"
                                    >
                                        <div className="flex items-center gap-1.5 text-emerald-300">
                                            <CheckCircle2 className="h-3.5 w-3.5" />
                                            <span className="text-xs font-semibold">{result}</span>
                                        </div>
                                        <p className="mt-2 text-xs leading-5 text-[#CBD5E1]">
                                            {label}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-sky-400/10 p-2.5">
                                    <Activity className="h-5 w-5 text-sky-300" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white">
                                        Quality checks performed
                                    </h3>
                                    <p className="text-xs text-[#94A3B8]">
                                        Recorded results from Silver and Gold validation
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 space-y-4">
                                {[
                                    {
                                        label: "Unmatched referential records",
                                        value: "0",
                                    },
                                    {
                                        label: "Invalid latitude / longitude values",
                                        value: "0",
                                    },
                                    {
                                        label: "Negative scheduled time values",
                                        value: "0",
                                    },
                                    {
                                        label: "Unexpected null values",
                                        value: "0",
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex items-center justify-between gap-3 border-b border-white/5 pb-3 last:border-0 last:pb-0"
                                    >
                                        <p className="text-sm text-[#CBD5E1]">{item.label}</p>
                                        <span className="shrink-0 font-mono text-sm font-semibold text-emerald-300">
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Gold outputs */}
                <section className="space-y-5">
                    <SectionHeading
                        eyebrow="Analytical data products"
                        title="Gold layer outputs"
                        description="The final analytical layer contains curated Parquet datasets used by CloudPulse analytics and dashboard components."
                    />

                    <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43]">
                        <div className="flex flex-col gap-2 border-b border-white/5 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center gap-3">
                                <Table2 className="h-5 w-5 text-sky-300" />
                                <div>
                                    <h3 className="font-semibold text-white">
                                        Gold dataset inventory
                                    </h3>
                                    <p className="text-xs text-[#94A3B8]">
                                        data/gold/
                                    </p>
                                </div>
                            </div>
                            <span className="text-xs text-[#94A3B8]">
                                5 Parquet datasets
                            </span>
                        </div>

                        <div className="divide-y divide-white/5">
                            {outputFiles.map((file) => (
                                <div
                                    key={file.name}
                                    className="grid grid-cols-1 gap-2 p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:px-5"
                                >
                                    <div className="min-w-0">
                                        <p className="break-all font-mono text-xs font-medium text-sky-200 sm:text-sm">
                                            {file.name}
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-[#94A3B8]">
                                            {file.description}
                                        </p>
                                    </div>
                                    <div className="sm:text-right">
                                        <p className="text-xs font-semibold text-white">
                                            {file.rows}
                                        </p>
                                        <p className="text-[11px] text-[#64748B]">
                                            {file.rows === "Generated" ? "Records" : "Rows"}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* AWS Glue Data Catalog */}
                <section className="space-y-5">
                    <SectionHeading
                        eyebrow="Metadata management"
                        title="AWS Glue Data Catalog"
                        description="After the Gold datasets are produced, AWS Glue Data Catalog provides a central metadata catalogue for the five analytical tables stored in Amazon S3."
                    />

                    <div className="overflow-hidden rounded-xl border border-amber-400/15 bg-[#172A43]">
                        <div className="flex flex-col gap-4 border-b border-white/5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300">
                                    <BookOpen className="h-5 w-5" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-white">
                                        Centralised metadata management
                                    </h3>
                                    <p className="mt-1 text-xs text-[#94A3B8]">
                                        AWS Glue Data Catalog · Gold layer
                                    </p>
                                </div>
                            </div>

                            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-3 py-1.5 text-xs font-medium text-amber-300">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                5 catalogue tables
                            </span>
                        </div>

                        <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                            <div className="rounded-lg border border-white/5 bg-[#0B1729]/60 p-4">
                                <div className="flex items-center gap-2 text-amber-300">
                                    <Database className="h-4 w-4" />
                                    <p className="text-xs font-semibold uppercase tracking-wider">
                                        Glue database
                                    </p>
                                </div>
                                <p className="mt-3 break-all font-mono text-sm font-semibold text-white">
                                    cloudpulse_analytics
                                </p>
                                <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                                    Central namespace containing the catalogue
                                    definitions for the five Gold analytical tables.
                                </p>
                            </div>

                            <div className="rounded-lg border border-white/5 bg-[#0B1729]/60 p-4">
                                <div className="flex items-center gap-2 text-sky-300">
                                    <HardDrive className="h-4 w-4" />
                                    <p className="text-xs font-semibold uppercase tracking-wider">
                                        Underlying data storage
                                    </p>
                                </div>
                                <p className="mt-3 text-sm font-semibold text-white">
                                    Amazon S3
                                </p>
                                <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                                    Stores the actual Gold-layer Parquet files,
                                    while Glue maintains their associated metadata.
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-white/5 p-5 sm:p-6">
                            <h3 className="text-sm font-semibold text-white">
                                What the catalogue manages
                            </h3>

                            <div className="mt-4 grid gap-3 sm:grid-cols-3">
                                {[
                                    {
                                        title: "Table definitions",
                                        description:
                                            "Catalogue entries representing the five Gold analytical datasets.",
                                    },
                                    {
                                        title: "Schema metadata",
                                        description:
                                            "Structured information describing the datasets and their columns.",
                                    },
                                    {
                                        title: "S3 locations",
                                        description:
                                            "Metadata identifying where the underlying Parquet data is stored.",
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.title}
                                        className="rounded-lg border border-white/5 bg-[#0B1729]/40 p-4"
                                    >
                                        <p className="text-sm font-medium text-white">
                                            {item.title}
                                        </p>
                                        <p className="mt-2 text-xs leading-5 text-[#94A3B8]">
                                            {item.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="flex items-start gap-3 border-t border-amber-400/10 bg-amber-400/5 p-4 sm:p-5">
                            <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
                            <p className="text-xs leading-6 text-[#CBD5E1]">
                                <span className="font-semibold text-amber-200">
                                    Important distinction:
                                </span>{" "}
                                AWS Glue Data Catalog is a supporting metadata
                                management component, not another ETL processing
                                layer. Amazon S3 stores the actual Parquet datasets,
                                while Glue maintains the metadata that describes
                                their tables, schemas and storage locations.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Processing window */}
                <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            <Clock3 className="h-5 w-5 text-sky-300" />
                            <h3 className="font-semibold text-white">
                                Operating data coverage
                            </h3>
                        </div>

                        <p className="mt-5 text-3xl font-bold text-white">
                            61 days
                        </p>
                        <p className="mt-1 text-sm text-[#94A3B8]">
                            26 November 2026 – 25 January 2027
                        </p>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            <div className="rounded-lg bg-[#0B1729]/60 p-3">
                                <p className="text-xl font-semibold text-sky-300">43</p>
                                <p className="mt-1 text-xs text-[#94A3B8]">
                                    Weekdays
                                </p>
                            </div>
                            <div className="rounded-lg bg-[#0B1729]/60 p-3">
                                <p className="text-xl font-semibold text-indigo-300">18</p>
                                <p className="mt-1 text-xs text-[#94A3B8]">
                                    Weekend days
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-xl border border-white/5 bg-[#172A43] p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            <HardDrive className="h-5 w-5 text-sky-300" />
                            <h3 className="font-semibold text-white">
                                Processing technology
                            </h3>
                        </div>

                        <div className="mt-5 space-y-4">
                            {[
                                {
                                    icon: FileArchive,
                                    name: "GTFS",
                                    description: "Public transport source data format",
                                },
                                {
                                    icon: Code2,
                                    name: "Python",
                                    description: "Ingestion, orchestration and validation",
                                },
                                {
                                    icon: Database,
                                    name: "DuckDB",
                                    description: "SQL transformations and analytical queries",
                                },
                                {
                                    icon: Layers3,
                                    name: "Parquet",
                                    description: "Columnar storage across data layers",
                                },
                            ].map((item) => (
                                <div key={item.name} className="flex items-center gap-3">
                                    <div className="rounded-lg bg-sky-400/10 p-2">
                                        <item.icon className="h-4 w-4 text-sky-300" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">
                                            {item.name}
                                        </p>
                                        <p className="text-xs text-[#94A3B8]">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <div className="border-t border-white/5 pt-5">
                    <p className="text-xs leading-5 text-[#64748B]">
                        CloudPulse data engineering pipeline · South East Queensland
                        GTFS scheduled transport data. Pipeline status and validation
                        figures represent recorded project execution results, not
                        real-time infrastructure monitoring.
                    </p>
                </div>
            </div>
        </AppShell>
    );
}