
import Image from "next/image";
import Link from "next/link";
import {
    Activity,
    ArrowRight,
    ArrowUpRight,
    BarChart3,
    CheckCircle2,
    Cloud,
    Database,
    GitBranch,
    Layers3,
    MapPin,
    Route,
    ShieldCheck,
    Sparkles,
    Zap,
} from "lucide-react";

const metrics = [
    {
        value: "1,922",
        label: "Routes analysed",
        icon: Route,
    },
    {
        value: "17,279",
        label: "Stops & stations",
        icon: MapPin,
    },
    {
        value: "1.09M",
        label: "Scheduled departures",
        icon: Activity,
    },
    {
        value: "61",
        label: "Operating dates",
        icon: BarChart3,
    },
];

const features = [
    {
        number: "01",
        icon: Route,
        title: "Route intelligence",
        description:
            "Explore route frequency, service patterns and scheduled activity across South East Queensland.",
    },
    {
        number: "02",
        icon: MapPin,
        title: "Stop coverage",
        description:
            "Understand how stops connect to routes and discover the distribution of transport services.",
    },
    {
        number: "03",
        icon: Activity,
        title: "Service patterns",
        description:
            "Identify peak periods, compare weekdays and weekends, and uncover service variability.",
    },
    {
        number: "04",
        icon: ShieldCheck,
        title: "Data quality",
        description:
            "Build reliable insights through structured processing, validation and reconciliation.",
    },
];

const technologies = [
    "Python",
    "DuckDB",
    "Pandas",
    "Parquet",
    "AWS",
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Recharts",
];

const pipelineStages = [
    {
        name: "Raw",
        detail: "GTFS source data",
        icon: Database,
    },
    {
        name: "Bronze",
        detail: "Ingest & preserve",
        icon: Layers3,
    },
    {
        name: "Silver",
        detail: "Clean & validate",
        icon: ShieldCheck,
    },
    {
        name: "Gold",
        detail: "Analytics ready",
        icon: BarChart3,
    },
];

function SectionLabel({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/[0.06] px-3.5 py-2 text-xs font-semibold tracking-wide text-cyan-300">
            <span className="size-1.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
            {children}
        </div>
    );
}

export default function Home() {
    return (
        <main className="relative min-h-screen overflow-hidden bg-[#060b16] text-white selection:bg-cyan-400/30 selection:text-white">

            {/* Background atmosphere */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-48 top-0 size-[550px] rounded-full bg-blue-600/[0.12] blur-[150px]" />
                <div className="absolute -right-48 top-40 size-[600px] rounded-full bg-cyan-500/[0.09] blur-[160px]" />
                <div className="absolute left-1/2 top-[950px] size-[600px] -translate-x-1/2 rounded-full bg-blue-600/[0.08] blur-[160px]" />

                <div
                    className="absolute inset-0 opacity-[0.12]"
                    style={{
                        backgroundImage:
                            "linear-gradient(rgba(148,163,184,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.12) 1px, transparent 1px)",
                        backgroundSize: "72px 72px",
                        maskImage:
                            "linear-gradient(to bottom, black, transparent 85%)",
                    }}
                />
            </div>

            {/* Navigation */}
            <header className="relative z-20 mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 sm:px-10 lg:px-16">

                <Link href="/" className="group flex items-center gap-3">
                    <div className="relative size-12 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
                        <Image
                            src="/cloudpulse-logo.png"
                            alt="CloudPulse logo"
                            fill
                            priority
                            sizes="48px"
                            className="object-contain p-1"
                        />
                    </div>

                    <div>
                        <p className="text-lg font-bold tracking-tight">
                            CloudPulse
                        </p>
                        <p className="text-[9px] font-semibold tracking-[0.22em] text-slate-500">
                            TRANSPORT INTELLIGENCE
                        </p>
                    </div>
                </Link>

                <nav className="hidden items-center gap-8 text-sm text-slate-400 lg:flex">
                    <a href="#platform" className="transition hover:text-white">
                        Platform
                    </a>
                    <a href="#analytics" className="transition hover:text-white">
                        Analytics
                    </a>
                    <a href="#pipeline" className="transition hover:text-white">
                        Data pipeline
                    </a>
                    <a href="#technology" className="transition hover:text-white">
                        Technology
                    </a>
                </nav>

                <div className="flex items-center gap-3">
                    <Link
                        href="/about"
                        className="hidden rounded-full px-4 py-2.5 text-sm text-slate-300 transition hover:text-white sm:inline-flex"
                    >
                        About
                    </Link>

                    <Link
                        href="/dashboard"
                        className="group inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-5 py-2.5 text-sm font-semibold text-cyan-200 shadow-[0_0_25px_rgba(34,211,238,0.08)] transition hover:border-cyan-200/60 hover:bg-cyan-400/20"
                    >
                        Open dashboard
                        <ArrowUpRight
                            size={15}
                            className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <section className="relative z-10 mx-auto grid min-h-[690px] max-w-[1440px] items-center gap-8 px-6 pb-20 pt-16 sm:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-16 lg:pb-28 lg:pt-20">

                <div className="relative z-10 max-w-3xl">

                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/[0.07] px-4 py-2 text-xs font-medium text-blue-200">
                        <Sparkles size={14} className="text-cyan-300" />
                        Turning transport data into intelligence
                    </div>

                    <h1 className="text-5xl font-bold leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[76px]">
                        Understand
                        <br />
                        the movement.
                        <br />
                        <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-indigo-400 bg-clip-text text-transparent">
                            Discover patterns.
                        </span>
                    </h1>

                    <p className="mt-8 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">
                        Making sense of South East Queensland's public
                        transport network through data engineering,
                        analytics and cloud-powered insights.
                    </p>

                    <div className="mt-10 flex flex-col gap-4 sm:flex-row">
                        <Link
                            href="/dashboard"
                            className="group inline-flex items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-7 py-4 text-sm font-bold text-[#06101d] shadow-[0_12px_40px_rgba(34,211,238,0.18)] transition hover:-translate-y-1 hover:shadow-[0_16px_50px_rgba(34,211,238,0.28)]"
                        >
                            Explore the dashboard
                            <ArrowRight
                                size={17}
                                className="transition group-hover:translate-x-1"
                            />
                        </Link>

                        <Link
                            href="/data-pipeline"
                            className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-7 py-4 text-sm font-semibold text-white transition hover:border-cyan-400/30 hover:bg-white/[0.07]"
                        >
                            <GitBranch size={17} className="text-cyan-300" />
                            Explore the pipeline
                        </Link>
                    </div>

                    <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-emerald-400" />
                            Analytics platform available
                        </span>
                        <span>South East Queensland, Australia</span>
                    </div>
                </div>

                {/* Mascot visual */}
                <div className="relative mx-auto flex w-full max-w-[590px] items-center justify-center lg:ml-auto">

                    <div className="absolute left-1/2 top-1/2 aspect-square w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-300/[0.08]" />
                    <div className="absolute left-1/2 top-1/2 aspect-square w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-blue-300/[0.12]" />
                    <div className="absolute left-1/2 top-1/2 size-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-400/[0.09] blur-[85px]" />

                    <div className="relative z-10 aspect-square w-full max-w-[520px]">
                        <Image
                            src="/welcome-page-mascot.png"
                            alt="CloudPulse mascot"
                            fill
                            priority
                            sizes="(max-width: 768px) 90vw, 520px"
                            className="object-contain drop-shadow-[0_20px_65px_rgba(34,211,238,0.17)]"
                        />
                    </div>

                    {/* Floating route card */}
                    <div className="absolute left-0 top-[20%] z-20 rounded-2xl border border-white/10 bg-[#111c2d]/90 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:-left-3">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                                <Route size={19} />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500">
                                    Network coverage
                                </p>
                                <p className="text-lg font-bold">1,922 routes</p>
                            </div>
                        </div>
                    </div>

                    {/* Floating departures card */}
                    <div className="absolute bottom-[19%] right-0 z-20 rounded-2xl border border-white/10 bg-[#111c2d]/90 p-4 shadow-2xl shadow-black/40 backdrop-blur-xl sm:-right-2">
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300">
                                <Activity size={19} />
                            </div>
                            <div>
                                <p className="text-[10px] text-slate-500">
                                    Scheduled activity
                                </p>
                                <p className="text-lg font-bold">1.09M+</p>
                            </div>
                        </div>
                    </div>

                    <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/10 bg-[#101a2b]/80 px-4 py-2 text-[10px] tracking-wide text-slate-400 backdrop-blur-xl">
                        <span className="text-cyan-300">●</span> DATA-DRIVEN TRANSPORT INTELLIGENCE
                    </div>
                </div>
            </section>

            {/* Metrics */}
            <section className="relative z-10 border-y border-white/[0.07] bg-white/[0.018]">
                <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x divide-y divide-white/[0.07] px-6 sm:px-10 md:grid-cols-4 md:divide-y-0 lg:px-16">

                    {metrics.map((metric) => {
                        const Icon = metric.icon;

                        return (
                            <div
                                key={metric.label}
                                className="group flex items-center gap-4 px-4 py-8 sm:px-7 lg:py-10"
                            >
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.06] text-cyan-300 transition group-hover:border-cyan-300/30 group-hover:bg-cyan-300/10">
                                    <Icon size={20} />
                                </div>

                                <div>
                                    <p className="text-2xl font-bold tracking-tight sm:text-3xl">
                                        {metric.value}
                                    </p>
                                    <p className="mt-1 text-xs text-slate-500">
                                        {metric.label}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Platform showcase */}
            <section
                id="platform"
                className="relative z-10 mx-auto max-w-[1440px] px-6 py-28 sm:px-10 lg:px-16 lg:py-36"
            >
                <div className="grid items-center gap-16 lg:grid-cols-[0.85fr_1.15fr]">

                    <div>
                        <SectionLabel>
                            THE CLOUDPULSE PLATFORM
                        </SectionLabel>

                        <h2 className="max-w-xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                            More than numbers.
                            <span className="mt-2 block text-slate-500">
                                A clearer picture of the network.
                            </span>
                        </h2>

                        <p className="mt-7 max-w-lg text-sm leading-8 text-slate-400 sm:text-base">
                            CloudPulse transforms structured public
                            transport data into meaningful information.
                            Explore how routes operate, where services
                            are concentrated and when scheduled activity
                            is highest across the network.
                        </p>

                        <Link
                            href="/dashboard"
                            className="mt-9 inline-flex items-center gap-3 text-sm font-semibold text-cyan-300 transition hover:gap-4"
                        >
                            Discover the analytics
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    {/* Actual dashboard preview */}
                    <div className="relative min-w-0">
                        <div className="absolute -inset-8 rounded-[40px] bg-cyan-500/[0.10] blur-[80px]" />

                        <div className="relative overflow-hidden rounded-2xl border border-cyan-300/15 bg-[#0c1423] shadow-2xl shadow-black/50">

                            {/* Preview header */}
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-[#101b2c] px-4 py-4 sm:px-5">

                                <div className="flex items-center gap-3">
                                    <div className="flex size-9 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
                                        <Activity size={17} />
                                    </div>

                                    <div>
                                        <p className="text-xs font-bold text-white">
                                            CloudPulse Dashboard
                                        </p>
                                        <p className="mt-0.5 text-[10px] text-slate-500">
                                            South East Queensland Analytics
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-3 py-1.5">
                                    <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                                    <span className="text-[9px] font-semibold tracking-wide text-emerald-300">
                                        LIVE PREVIEW
                                    </span>
                                </div>
                            </div>

                            {/* Embedded real dashboard */}
                            <div className="relative aspect-[1.55/1] overflow-hidden bg-[#070d19]">

                                <iframe
                                    src="/dashboard"
                                    title="CloudPulse dashboard preview"
                                    loading="lazy"
                                    className="absolute left-0 top-0 h-[1000px] w-[1600px] origin-top-left scale-[0.22] sm:scale-[0.36] lg:scale-[0.40] xl:scale-[0.46]"
                                    style={{
                                        border: "none",
                                    }}
                                />

                                {/* Bottom fade */}
                                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0c1423] to-transparent" />
                            </div>

                            {/* Preview footer */}
                            <div className="flex flex-col justify-between gap-4 border-t border-white/[0.07] bg-[#101b2c] px-4 py-4 sm:flex-row sm:items-center sm:px-5">

                                <div>
                                    <p className="text-xs font-semibold text-white">
                                        Explore the real platform.
                                    </p>
                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Interactive analytics, charts and transport insights.
                                    </p>
                                </div>

                                <Link
                                    href="/dashboard"
                                    className="group inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-5 py-3 text-xs font-bold text-[#06101d] transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-cyan-500/20"
                                >
                                    Explore full dashboard
                                    <ArrowUpRight
                                        size={15}
                                        className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                    />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Analytics features */}
            <section
                id="analytics"
                className="relative z-10 border-y border-white/[0.06] bg-[#0a1220]/70"
            >
                <div className="mx-auto max-w-[1440px] px-6 py-28 sm:px-10 lg:px-16 lg:py-32">

                    <div className="mx-auto max-w-2xl text-center">
                        <SectionLabel>
                            BUILT FOR INSIGHT
                        </SectionLabel>

                        <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">
                            Explore the network
                            <span className="block text-slate-500">
                                from every angle.
                            </span>
                        </h2>

                        <p className="mt-6 text-sm leading-7 text-slate-400 sm:text-base">
                            Turn complex transport schedules into
                            understandable, interactive analytics.
                        </p>
                    </div>

                    <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map((feature) => {
                            const Icon = feature.icon;

                            return (
                                <div
                                    key={feature.number}
                                    className="group rounded-2xl border border-white/[0.07] bg-white/[0.025] p-7 transition duration-300 hover:-translate-y-2 hover:border-cyan-300/25 hover:bg-cyan-300/[0.035]"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex size-12 items-center justify-center rounded-xl border border-cyan-300/10 bg-cyan-300/[0.07] text-cyan-300 transition group-hover:bg-cyan-300/15">
                                            <Icon size={21} />
                                        </div>
                                        <span className="text-xs font-semibold tracking-widest text-slate-700">
                                            {feature.number}
                                        </span>
                                    </div>

                                    <h3 className="mt-8 text-lg font-semibold">
                                        {feature.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-slate-500">
                                        {feature.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* Data pipeline */}
            <section
                id="pipeline"
                className="relative z-10 mx-auto max-w-[1440px] px-6 py-28 sm:px-10 lg:px-16 lg:py-36"
            >
                <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">

                    <div>
                        <SectionLabel>
                            ENGINEERED FOR RELIABLE DATA
                        </SectionLabel>

                        <h2 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
                            From raw data
                            <span className="block text-cyan-300">
                                to real insights.
                            </span>
                        </h2>

                        <p className="mt-7 max-w-lg text-sm leading-8 text-slate-400 sm:text-base">
                            Behind every visualisation is a structured
                            data engineering workflow. CloudPulse uses
                            a layered pipeline to ingest, clean,
                            validate and transform GTFS data into
                            analytics-ready datasets.
                        </p>

                        <Link
                            href="/data-pipeline"
                            className="mt-9 inline-flex items-center gap-3 text-sm font-semibold text-cyan-300 transition hover:gap-4"
                        >
                            Explore the data pipeline
                            <ArrowRight size={17} />
                        </Link>
                    </div>

                    <div className="relative rounded-3xl border border-white/[0.08] bg-gradient-to-br from-[#101d31] to-[#0a1220] p-6 shadow-2xl shadow-black/30 sm:p-9">

                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold">
                                    Data transformation workflow
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Medallion architecture
                                </p>
                            </div>

                            <div className="flex size-10 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300">
                                <GitBranch size={20} />
                            </div>
                        </div>

                        <div className="space-y-3">
                            {pipelineStages.map((stage, index) => {
                                const Icon = stage.icon;

                                return (
                                    <div key={stage.name}>
                                        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4 transition hover:border-cyan-300/20 hover:bg-white/[0.055]">
                                            <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-cyan-300/[0.08] text-cyan-300">
                                                <Icon size={21} />
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-3">
                                                    <p className="font-semibold">
                                                        {stage.name}
                                                    </p>
                                                    <span className="rounded-full bg-emerald-400/[0.08] px-2 py-0.5 text-[9px] font-semibold text-emerald-300">
                                                        VALIDATED
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs text-slate-500">
                                                    {stage.detail}
                                                </p>
                                            </div>

                                            <CheckCircle2
                                                size={18}
                                                className="shrink-0 text-emerald-400"
                                            />
                                        </div>

                                        {index !== pipelineStages.length - 1 && (
                                            <div className="ml-9 flex h-5 items-center">
                                                <div className="h-full border-l border-dashed border-cyan-400/30" />
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div className="mt-7 flex items-center gap-2 rounded-xl border border-cyan-300/10 bg-cyan-300/[0.05] p-3 text-xs text-cyan-200">
                            <Zap size={15} />
                            Structured data. Validated transformations. Meaningful analytics.
                        </div>
                    </div>
                </div>
            </section>

            {/* Technology */}
            <section
                id="technology"
                className="relative z-10 border-y border-white/[0.06] bg-[#0a1220]/70"
            >
                <div className="mx-auto max-w-[1440px] px-6 py-24 text-center sm:px-10 lg:px-16">

                    <SectionLabel>
                        THE TECHNOLOGY BEHIND IT
                    </SectionLabel>

                    <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                        Built with modern data technologies.
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-400">
                        Combining data engineering, cloud infrastructure
                        and modern web development to deliver a complete
                        analytics experience.
                    </p>

                    <div className="mx-auto mt-12 flex max-w-4xl flex-wrap justify-center gap-3">
                        {technologies.map((technology) => (
                            <div
                                key={technology}
                                className="rounded-full border border-white/[0.08] bg-white/[0.035] px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-cyan-300/30 hover:bg-cyan-300/[0.06] hover:text-cyan-200"
                            >
                                {technology}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Closing CTA */}
            <section className="relative z-10 overflow-hidden px-6 py-28 sm:px-10 lg:px-16 lg:py-36">
                <div className="absolute left-1/2 top-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-500/[0.12] blur-[130px]" />

                <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[32px] border border-cyan-300/15 bg-gradient-to-br from-[#12243a] via-[#101b2e] to-[#0b1220] px-7 py-16 text-center shadow-2xl shadow-black/30 sm:px-14 sm:py-20">

                    <div className="absolute -right-20 -top-32 size-80 rounded-full border border-cyan-300/[0.08]" />
                    <div className="absolute -bottom-40 -left-24 size-96 rounded-full border border-blue-300/[0.08]" />

                    <div className="relative z-10">
                        <div className="mx-auto mb-7 flex size-14 items-center justify-center rounded-2xl border border-cyan-300/20 bg-cyan-300/10 text-cyan-300">
                            <Cloud size={26} />
                        </div>

                        <p className="text-xs font-semibold tracking-[0.2em] text-cyan-300">
                            THE NETWORK IS WAITING
                        </p>

                        <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
                            Ready to explore
                            <span className="block bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">
                                the bigger picture?
                            </span>
                        </h2>

                        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
                            Dive into the data, explore the transport
                            network and discover the insights behind
                            South East Queensland's scheduled services.
                        </p>

                        <Link
                            href="/dashboard"
                            className="group mt-9 inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-cyan-400 to-blue-500 px-8 py-4 text-sm font-bold text-[#06101d] shadow-lg shadow-cyan-500/15 transition hover:-translate-y-1"
                        >
                            Explore CloudPulse
                            <ArrowUpRight
                                size={17}
                                className="transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="relative z-10 border-t border-white/[0.07] bg-[#050914]">
                <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-6 py-10 sm:px-10 md:flex-row md:items-center md:justify-between lg:px-16">

                    <Link href="/" className="flex items-center gap-3">
                        <div className="relative size-10 overflow-hidden rounded-lg border border-white/10 bg-white/[0.04]">
                            <Image
                                src="/cloudpulse-logo.png"
                                alt="CloudPulse"
                                fill
                                sizes="40px"
                                className="object-contain p-1"
                            />
                        </div>
                        <div>
                            <p className="text-sm font-bold">
                                CloudPulse
                            </p>
                            <p className="text-[10px] text-slate-500">
                                Transport Intelligence
                            </p>
                        </div>
                    </Link>

                    <div className="flex flex-wrap gap-x-7 gap-y-3 text-xs text-slate-500">
                        <Link href="/dashboard" className="transition hover:text-cyan-300">
                            Dashboard
                        </Link>
                        <Link href="/data-pipeline" className="transition hover:text-cyan-300">
                            Data Pipeline
                        </Link>
                        <Link href="/about" className="transition hover:text-cyan-300">
                            About
                        </Link>
                    </div>

                    <p className="text-xs text-slate-600">
                        © {new Date().getFullYear()} CloudPulse. Built with data and curiosity.
                    </p>
                </div>
            </footer>
        </main>
    );
}