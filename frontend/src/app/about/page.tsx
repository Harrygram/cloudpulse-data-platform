"use client";

import Image from "next/image";
import Link from "next/link";
import { AppShell } from "@/components/dashboard/app-shell";
import {
    Activity,
    ArrowRight,
    BarChart3,
    Bus,
    Cloud,
    Code2,
    Database,
    GitBranch,
    MapPin,
    Route,
    TrendingUp,
    Layers3,
    Clock3,
    Server,
    ShieldCheck,
    HardDrive,
    BookOpen,
} from "lucide-react";

const capabilities = [
    {
        icon: Route,
        title: "Route Analytics",
        description:
            "Explore route-level service frequency, scheduled departures and operational patterns across the network.",
    },
    {
        icon: MapPin,
        title: "Stop Coverage",
        description:
            "Understand stop distribution, route accessibility and how public transport services connect across locations.",
    },
    {
        icon: Activity,
        title: "Service Patterns",
        description:
            "Discover peak service periods and compare scheduled activity across different days and hours.",
    },
    {
        icon: BarChart3,
        title: "Performance Insights",
        description:
            "Examine service consistency, variability and weekday versus weekend scheduling differences.",
    },
];

const technologies = [
    { name: "Python", category: "Data Engineering" },
    { name: "DuckDB", category: "Data Processing" },
    { name: "Pandas", category: "Data Analysis" },
    { name: "Apache Parquet", category: "Data Storage" },
    { name: "Next.js", category: "Frontend Framework" },
    { name: "React", category: "User Interface" },
    { name: "TypeScript", category: "Development" },
    { name: "Tailwind CSS", category: "Styling" },
    { name: "Recharts", category: "Visualisation" },
    { name: "Amazon S3", category: "Cloud Storage" },
    { name: "AWS Glue Data Catalog", category: "Metadata Management" },
    { name: "AWS Lambda", category: "Serverless Computing" },
    { name: "Amazon EventBridge", category: "Scheduled Automation" },
    { name: "AWS IAM", category: "Access Management" },
    { name: "Amazon CloudWatch", category: "Monitoring & Logging" },
    { name: "AWS SDK for JavaScript v3", category: "Cloud Integration" },
];

const pipeline = [
    {
        stage: "01",
        name: "Bronze",
        subtitle: "Raw data",
        description:
            "Original GTFS datasets are collected and organised while preserving their source structure.",
        icon: Database,
        color: "text-orange-400",
        background: "bg-orange-400/10",
    },
    {
        stage: "02",
        name: "Silver",
        subtitle: "Cleaned data",
        description:
            "Data is transformed, standardised and validated to improve quality and consistency.",
        icon: Layers3,
        color: "text-slate-300",
        background: "bg-slate-400/10",
    },
    {
        stage: "03",
        name: "Gold",
        subtitle: "Analytics-ready",
        description:
            "Prepared datasets are aggregated into analytical tables for dashboard insights.",
        icon: BarChart3,
        color: "text-amber-400",
        background: "bg-amber-400/10",
    },
];

const monitoringStages = [
    {
        stage: "01",
        name: "Amazon EventBridge",
        subtitle: "Scheduled trigger",
        description:
            "A recurring schedule triggers the health-check Lambda function every 15 minutes.",
        icon: Clock3,
        color: "text-purple-400",
        background: "bg-purple-400/10",
    },
    {
        stage: "02",
        name: "AWS Lambda",
        subtitle: "Availability checks",
        description:
            "A serverless Python function checks the availability of five Gold-layer datasets in Amazon S3.",
        icon: Server,
        color: "text-amber-400",
        background: "bg-amber-400/10",
    },
    {
        stage: "03",
        name: "Amazon S3",
        subtitle: "Health snapshot",
        description:
            "A sanitised JSON health report is published to a private S3 location for application access.",
        icon: HardDrive,
        color: "text-cyan-400",
        background: "bg-cyan-400/10",
    },
    {
        stage: "04",
        name: "CloudPulse API",
        subtitle: "Secure retrieval",
        description:
            "The Next.js API retrieves the snapshot using dedicated, least-privilege AWS credentials.",
        icon: ShieldCheck,
        color: "text-emerald-400",
        background: "bg-emerald-400/10",
    },
];

export default function AboutPage() {
    return (
        <AppShell>
            <main className="mx-auto w-full max-w-7xl space-y-16 px-4 py-8 sm:px-6 lg:px-8">

                {/* HERO */}
                <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-blue-950/60 via-slate-950 to-slate-950 p-6 sm:p-10 lg:p-14">
                    <div className="pointer-events-none absolute -right-20 -top-24 size-80 rounded-full bg-cyan-500/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-blue-600/10 blur-3xl" />

                    <div className="relative grid items-center gap-10 lg:grid-cols-[1.15fr_0.85fr]">
                        <div>
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-300">
                                <Cloud className="size-3.5" />
                                ABOUT CLOUDPULSE
                            </div>

                            <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                                Making transport data
                                <span className="block bg-gradient-to-r from-cyan-300 to-blue-500 bg-clip-text text-transparent">
                                    easier to understand.
                                </span>
                            </h1>

                            <p className="mt-6 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                                CloudPulse is a transport intelligence platform
                                built to transform South East Queensland&apos;s
                                public transport schedule data into meaningful
                                insights through data engineering, analytics
                                and interactive visualisation.
                            </p>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <Link
                                    href="/"
                                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                                >
                                    Explore Dashboard
                                    <ArrowRight className="size-4" />
                                </Link>

                                <Link
                                    href="/data-pipeline"
                                    className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/10"
                                >
                                    View Data Pipeline
                                </Link>
                            </div>
                        </div>

                        <div className="relative mx-auto w-full max-w-md">
                            <div className="absolute inset-8 rounded-full bg-cyan-500/10 blur-3xl" />
                            <Image
                                src="/cloudpulse-logo.png"
                                alt="CloudPulse robot mascot and logo"
                                width={650}
                                height={650}
                                priority
                                className="relative h-auto w-full object-contain drop-shadow-[0_0_35px_rgba(34,211,238,0.12)]"
                            />
                        </div>
                    </div>
                </section>

                {/* MISSION */}
                <section className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
                            OUR MISSION
                        </p>
                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                            Turning schedules into insights.
                        </h2>
                    </div>

                    <div className="space-y-4 text-sm leading-7 text-slate-400 sm:text-base">
                        <p>
                            Public transport networks generate large amounts
                            of structured schedule data. However, raw datasets
                            can be difficult to explore and interpret without
                            the right processing and analytical tools.
                        </p>
                        <p>
                            CloudPulse aims to bridge that gap. By building a
                            structured data pipeline and an interactive
                            analytics platform, the project makes scheduled
                            transport information easier to explore, compare
                            and understand.
                        </p>
                    </div>
                </section>

                {/* CAPABILITIES */}
                <section>
                    <div className="mb-7">
                        <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
                            THE PLATFORM
                        </p>
                        <h2 className="mt-3 text-3xl font-bold text-white">
                            What CloudPulse offers
                        </h2>
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                            A collection of analytical tools designed to
                            explore different dimensions of the SEQ scheduled
                            public transport network.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        {capabilities.map((item) => {
                            const Icon = item.icon;

                            return (
                                <div
                                    key={item.title}
                                    className="group rounded-2xl border border-white/10 bg-slate-900/50 p-6 transition hover:border-cyan-400/30 hover:bg-slate-900"
                                >
                                    <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400 transition group-hover:bg-cyan-400/15">
                                        <Icon className="size-5" />
                                    </div>

                                    <h3 className="text-lg font-semibold text-white">
                                        {item.title}
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-slate-400">
                                        {item.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* DATA PIPELINE */}
                <section className="rounded-3xl border border-white/10 bg-slate-900/40 p-6 sm:p-9">
                    <div className="mb-8">
                        <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
                            UNDER THE HOOD
                        </p>
                        <h2 className="mt-3 text-3xl font-bold text-white">
                            From raw data to insights.
                        </h2>
                        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
                            CloudPulse follows a medallion-style data
                            architecture to organise, transform and prepare
                            transport data for analysis.
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-3">
                        {pipeline.map((item, index) => {
                            const Icon = item.icon;

                            return (
                                <div key={item.name} className="relative">
                                    <div className="h-full rounded-2xl border border-white/10 bg-slate-950/70 p-6">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold tracking-widest text-slate-500">
                                                STAGE {item.stage}
                                            </span>
                                            <div className={`flex size-10 items-center justify-center rounded-xl ${item.background} ${item.color}`}>
                                                <Icon className="size-5" />
                                            </div>
                                        </div>

                                        <h3 className="mt-6 text-xl font-bold text-white">
                                            {item.name}
                                        </h3>
                                        <p className={`mt-1 text-xs font-medium ${item.color}`}>
                                            {item.subtitle}
                                        </p>
                                        <p className="mt-4 text-sm leading-6 text-slate-400">
                                            {item.description}
                                        </p>
                                    </div>

                                    {index !== 2 && (
                                        <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden size-6 -translate-y-1/2 text-slate-500 md:block" />
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-6 flex items-center gap-3 rounded-xl border border-cyan-400/10 bg-cyan-400/5 p-4">
                        <GitBranch className="size-5 shrink-0 text-cyan-400" />
                        <p className="text-xs leading-5 text-slate-400 sm:text-sm">
                            Each stage contributes to a structured workflow
                            that supports reliable, repeatable analytical
                            outputs.
                        </p>
                    </div>
                </section>

                {/* AWS GLUE DATA CATALOG */}
                <section className="relative overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-950/20 via-slate-950 to-slate-950 p-6 sm:p-9">
                    <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-amber-500/10 blur-3xl" />

                    <div className="relative">
                        <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.2em] text-amber-400">
                                    DATA CATALOGUE
                                </p>
                                <h2 className="mt-3 text-3xl font-bold text-white">
                                    Organising analytical data with AWS Glue.
                                </h2>
                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                                    CloudPulse uses AWS Glue Data Catalog to
                                    centrally organise metadata for its five
                                    Gold-layer analytical datasets, making
                                    their table definitions, schemas and
                                    Amazon S3 storage locations easier to
                                    discover and manage.
                                </p>
                            </div>

                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-amber-400/20 bg-amber-400/10 text-amber-400">
                                <BookOpen className="size-6" />
                            </div>
                        </div>

                        <div className="grid gap-4 md:grid-cols-3">
                            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                                <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-amber-400/10 text-amber-400">
                                    <Database className="size-5" />
                                </div>
                                <p className="text-xs font-medium text-slate-500">
                                    GLUE DATABASE
                                </p>
                                <h3 className="mt-2 break-all text-lg font-bold text-white">
                                    cloudpulse_analytics
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-400">
                                    A central database namespace for the
                                    Gold-layer catalogue tables.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                                <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                                    <Layers3 className="size-5" />
                                </div>
                                <p className="text-xs font-medium text-slate-500">
                                    CATALOGUE TABLES
                                </p>
                                <h3 className="mt-2 text-lg font-bold text-white">
                                    5 Gold tables
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-400">
                                    Table definitions describe the five
                                    analytical Parquet datasets produced
                                    by the pipeline.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
                                <div className="mb-4 flex size-10 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                                    <HardDrive className="size-5" />
                                </div>
                                <p className="text-xs font-medium text-slate-500">
                                    UNDERLYING STORAGE
                                </p>
                                <h3 className="mt-2 text-lg font-bold text-white">
                                    Amazon S3
                                </h3>
                                <p className="mt-2 text-sm leading-6 text-slate-400">
                                    The actual Parquet files remain stored
                                    in the CloudPulse data lake on S3.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-400/10 bg-amber-400/5 p-4">
                            <BookOpen className="mt-0.5 size-5 shrink-0 text-amber-400" />
                            <p className="text-xs leading-6 text-slate-400 sm:text-sm">
                                <span className="font-semibold text-slate-200">
                                    Catalogue versus storage:
                                </span>{" "}
                                Amazon S3 stores the Parquet data, while
                                AWS Glue Data Catalog stores the metadata
                                that describes the tables and where their
                                data is located. Glue supports data discovery
                                and organisation; it does not replace S3 or
                                perform the pipeline transformations.
                            </p>
                        </div>
                    </div>
                </section>

                {/* AUTOMATED CLOUD MONITORING */}
                <section className="relative overflow-hidden rounded-3xl border border-purple-400/20 bg-gradient-to-br from-purple-950/20 via-slate-950 to-slate-950 p-6 sm:p-9">
                    <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-purple-500/10 blur-3xl" />

                    <div className="relative">
                        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-semibold tracking-[0.2em] text-purple-400">
                                    SERVERLESS CLOUD ARCHITECTURE
                                </p>
                                <h2 className="mt-3 text-3xl font-bold text-white">
                                    Automated cloud monitoring.
                                </h2>
                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                                    CloudPulse uses AWS serverless services to
                                    automatically monitor Gold-layer dataset
                                    availability and publish health information
                                    for the dashboard.
                                </p>
                            </div>

                            <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-400">
                                <Activity className="size-3.5" />
                                Every 15 minutes
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            {monitoringStages.map((item, index) => {
                                const Icon = item.icon;

                                return (
                                    <div key={item.stage} className="relative">
                                        <div className="h-full rounded-2xl border border-white/10 bg-slate-900/70 p-5 transition hover:border-purple-400/30">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold tracking-widest text-slate-500">
                                                    STEP {item.stage}
                                                </span>
                                                <div className={`flex size-10 items-center justify-center rounded-xl ${item.background} ${item.color}`}>
                                                    <Icon className="size-5" />
                                                </div>
                                            </div>

                                            <h3 className="mt-6 text-lg font-bold text-white">
                                                {item.name}
                                            </h3>

                                            <p className={`mt-1 text-xs font-medium ${item.color}`}>
                                                {item.subtitle}
                                            </p>

                                            <p className="mt-4 text-sm leading-6 text-slate-400">
                                                {item.description}
                                            </p>
                                        </div>

                                        {index !== 3 && (
                                            <ArrowRight className="absolute -right-3 top-1/2 z-10 hidden size-6 -translate-y-1/2 text-purple-300/60 xl:block" />
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                                <div className="flex items-center gap-2 text-purple-400">
                                    <Clock3 className="size-4" />
                                    <h3 className="text-sm font-semibold">
                                        Scheduled health checks
                                    </h3>
                                </div>
                                <p className="mt-3 text-sm leading-6 text-slate-400">
                                    Amazon EventBridge invokes the Lambda
                                    function on a recurring 15-minute schedule,
                                    removing the need for manual health checks.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                                <div className="flex items-center gap-2 text-emerald-400">
                                    <ShieldCheck className="size-4" />
                                    <h3 className="text-sm font-semibold">
                                        Secure data access
                                    </h3>
                                </div>
                                <p className="mt-3 text-sm leading-6 text-slate-400">
                                    Private S3 storage and dedicated IAM
                                    permissions keep the health snapshot
                                    separate from the underlying Gold datasets.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex items-start gap-3 rounded-xl border border-purple-400/10 bg-purple-400/5 p-4">
                            <Activity className="mt-0.5 size-5 shrink-0 text-purple-400" />
                            <p className="text-xs leading-6 text-slate-400 sm:text-sm">
                                <span className="font-semibold text-slate-200">
                                    Monitoring scope:
                                </span>{" "}
                                The health check verifies that the five Gold
                                dataset objects are available in Amazon S3.
                                It does not independently validate their
                                contents, freshness, analytical accuracy or
                                successful execution of the full data pipeline.
                            </p>
                        </div>
                    </div>
                </section>

                {/* TECHNOLOGY */}
                <section>
                    <div className="mb-7">
                        <p className="text-xs font-semibold tracking-[0.2em] text-cyan-400">
                            TECHNOLOGY STACK
                        </p>

                        <h2 className="mt-3 text-3xl font-bold text-white">
                            Built with modern technologies.
                        </h2>

                        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                            CloudPulse brings together data engineering,
                            application development and AWS cloud technologies
                            to build an end-to-end transport analytics platform,
                            covering data processing, cloud storage, scheduled
                            automation, serverless monitoring and interactive
                            visualisation.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
                        {technologies.map((tech, index) => (
                            <div
                                key={tech.name}
                                className={`group col-span-1 flex min-w-0 items-center gap-4 rounded-xl border border-white/10 bg-slate-900/50 p-4 transition hover:border-cyan-400/30 hover:bg-slate-900 sm:col-span-1 lg:col-span-2 ${
                                    index === 12
                                        ? "lg:col-start-1"
                                        : index === 13
                                          ? "lg:col-start-3"
                                          : index === 14
                                            ? "lg:col-start-5"
                                            : index === 15
                                              ? "lg:col-start-3"
                                              : ""
                                }`}
                            >
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-400 transition group-hover:bg-cyan-400/15">
                                    <Code2 className="size-5" />
                                </div>

                                <div className="min-w-0">
                                    <p className="break-words text-sm font-semibold text-white">
                                        {tech.name}
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500">
                                        {tech.category}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* DATA SOURCE */}
                <section className="grid gap-6 rounded-3xl border border-white/10 bg-gradient-to-r from-slate-900 to-blue-950/40 p-6 sm:p-9 md:grid-cols-[1fr_auto] md:items-center">
                    <div>
                        <div className="flex items-center gap-2 text-cyan-400">
                            <Bus className="size-5" />
                            <span className="text-xs font-semibold tracking-[0.18em]">
                                DATA FOUNDATION
                            </span>
                        </div>

                        <h2 className="mt-4 text-2xl font-bold text-white sm:text-3xl">
                            Focused on South East Queensland.
                        </h2>

                        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">
                            The platform uses General Transit Feed
                            Specification (GTFS) schedule data to explore
                            routes, stops, trips and scheduled service
                            patterns across the South East Queensland
                            public transport network.
                        </p>
                    </div>

                    <div className="flex size-20 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 text-cyan-400">
                        <MapPin className="size-9" />
                    </div>
                </section>

                {/* DEVELOPER */}
                <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-blue-950/40 p-6 sm:p-10">
                    <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-cyan-500/10 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-blue-500/10 blur-3xl" />

                    <div className="relative grid gap-10 md:grid-cols-[1fr_auto] md:items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-300">
                                <Code2 className="size-3.5" />
                                MEET THE DEVELOPER
                            </div>

                            <h2 className="mt-5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                                Hi, I&apos;m Sarvesh Jayaseelan.
                            </h2>

                            <p className="mt-3 text-sm font-medium text-cyan-400 sm:text-base">
                                Second-year Bachelor of Information Technology student at QUT
                            </p>

                            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                                I&apos;m currently pursuing a Bachelor of Information Technology
                                at Queensland University of Technology (QUT), majoring in
                                Computer Science with a minor in Data Science.
                            </p>

                            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                                I&apos;m passionate about exploring how technology, data and
                                intelligent systems can solve real-world problems. My
                                interests include data engineering, analytics, artificial
                                intelligence and cloud computing.
                            </p>

                            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
                                CloudPulse is one of my hands-on projects, where I bring
                                these interests together by building a data pipeline and
                                interactive transport analytics platform. Through this
                                project, I&apos;m developing practical experience in data
                                processing, analytical modelling, application development
                                and turning complex datasets into meaningful insights.
                            </p>

                            <div className="mt-6 flex flex-wrap gap-2">
                                {[
                                    "Computer Science",
                                    "Data Science",
                                    "Data Engineering",
                                    "Artificial Intelligence",
                                    "Cloud Computing",
                                ].map((skill) => (
                                    <span
                                        key={skill}
                                        className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300"
                                    >
                                        {skill}
                                    </span>
                                ))}
                            </div>

                            <p className="mt-7 text-xs text-slate-500">
                                Exploring technology. Building practical solutions.
                                Learning through real-world projects.
                            </p>
                        </div>

                        {/* DEVELOPER PHOTO */}
                        <div className="relative mx-auto flex justify-center md:justify-end">
                            <div className="absolute inset-0 scale-75 rounded-full bg-cyan-400/20 blur-[65px]" />

                            <div className="absolute right-1/2 top-1/2 aspect-square w-96 translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-400/10 md:right-0 md:translate-x-0" />
                            <div className="absolute right-1/2 top-1/2 aspect-square w-80 translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-400/10 md:right-0 md:translate-x-0" />

                            <div className="group relative z-10 w-72 sm:w-80 lg:w-96">
                                <div className="absolute -inset-[2px] rounded-[26px] bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-500 opacity-70 blur-[2px] transition duration-500 group-hover:opacity-100" />

                                <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-cyan-300/30 bg-slate-900 p-1">
                                    <Image
                                        src="/sarvesh-jayaseelan.jpeg"
                                        alt="Sarvesh Jayaseelan"
                                        width={420}
                                        height={525}
                                        className="h-full w-full rounded-[20px] object-cover object-center transition duration-700 group-hover:scale-105"
                                    />

                                    <div className="pointer-events-none absolute inset-1 rounded-[20px] bg-gradient-to-t from-slate-950/70 via-transparent to-cyan-400/10" />

                                    <div className="absolute bottom-4 left-4 right-4">
                                        <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 backdrop-blur-md">
                                            <p className="text-[10px] font-semibold tracking-[0.2em] text-cyan-400">
                                                CLOUDPULSE
                                            </p>

                                            <p className="mt-0.5 text-xs font-medium text-white">
                                                Developer & Creator
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="absolute -right-4 top-6 rounded-xl border border-cyan-400/20 bg-slate-950/95 px-3 py-2 shadow-xl shadow-cyan-950/40 backdrop-blur-md">
                                    <p className="text-[10px] font-semibold tracking-wider text-cyan-400">
                                        QUT
                                    </p>
                                    <p className="text-[10px] text-slate-400">
                                        Computer Science
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* FOOTER CTA */}
                <section className="pb-6 text-center">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                        <TrendingUp className="size-6" />
                    </div>

                    <h2 className="mt-5 text-2xl font-bold text-white">
                        Explore the data. Discover the patterns.
                    </h2>

                    <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400">
                        See how scheduled transport data can become
                        something more useful through data engineering
                        and analytics.
                    </p>

                    <Link
                        href="/"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                    >
                        Explore CloudPulse
                        <ArrowRight className="size-4" />
                    </Link>

                    <p className="mt-8 text-xs text-slate-600">
                        CloudPulse · Transport Intelligence
                    </p>
                </section>
            </main>
        </AppShell>
    );
}