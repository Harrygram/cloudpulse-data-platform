
"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
    Activity,
    BarChart3,
    Cloud,
    Clock3,
    GitBranch,
    Gauge,
    Layers3,
    LayoutDashboard,
    MapPin,
    Menu,
    PanelLeftClose,
    Route,
    ShieldCheck,
    TrendingUp,
    Users,
    X,
} from "lucide-react";

const navigation = [
    { label: "Overview", href: "/dashboard", icon: LayoutDashboard, group: "Dashboard" },
    { label: "Service Patterns", href: "/service-patterns", icon: Activity, group: "Analytics" },
    { label: "Route Analytics", href: "/route-analytics", icon: Route, group: "Analytics" },
    { label: "Stop Coverage", href: "/stop-coverage", icon: MapPin, group: "Analytics" },
    { label: "Peak Hours", href: "/peak-hours", icon: Clock3, group: "Analytics" },
    { label: "Day Comparison", href: "/day-comparison", icon: BarChart3, group: "Analytics" },
    { label: "Service Consistency", href: "/service-consistency", icon: ShieldCheck, group: "Analytics" },
    { label: "Service Variability", href: "/service-variability", icon: TrendingUp, group: "Analytics" },
    { label: "Stop Distribution", href: "/stop-distribution", icon: Users, group: "Analytics" },
    { label: "Scheduled Visits", href: "/scheduled-visits", icon: Gauge, group: "Analytics" },
    { label: "Data Pipeline", href: "/data-pipeline", icon: GitBranch, group: "Platform" },
    { label: "AWS Health", href: "/aws-health", icon: Cloud, group: "Platform" },
    { label: "About CloudPulse", href: "/about", icon: Layers3, group: "Platform" },
];

export function AppShell({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    const [expanded, setExpanded] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const groups = ["Dashboard", "Analytics", "Platform"];

    const currentPage =
        navigation.find((item) => item.href === pathname)?.label ??
        "CloudPulse";

    return (
        <div className="min-h-screen bg-background text-foreground">

            {/* Mobile navigation overlay */}
            {mobileOpen && (
                <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setMobileOpen(false)}
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50
                    flex flex-col
                    border-r border-sidebar-border
                    bg-sidebar
                    transition-all duration-300 ease-in-out
                    ${
                        mobileOpen
                            ? "w-64 translate-x-0"
                            : "-translate-x-full md:translate-x-0"
                    }
                    ${
                        expanded
                            ? "md:w-64"
                            : "md:w-[76px]"
                    }
                `}
            >

                {/* Sidebar brand */}
                <div className="flex h-[76px] shrink-0 items-center justify-between gap-3 border-b border-sidebar-border px-4">

                    <Link
                        href="/dashboard"
                        onClick={() => setMobileOpen(false)}
                        aria-label="CloudPulse dashboard"
                        className="flex min-w-0 items-center gap-3"
                    >
                        <div className="relative size-14 shrink-0 overflow-hidden rounded-xl">
                            <Image
                                src="/cloudpulse-logo.png"
                                alt="CloudPulse mascot"
                                fill
                                priority
                                sizes="56px"
                                className="object-contain"
                            />
                        </div>

                        {(expanded || mobileOpen) && (
                            <div className="min-w-0">
                                <p className="text-base font-bold tracking-tight text-foreground">
                                    CloudPulse
                                </p>
                                <p className="whitespace-nowrap text-[8px] tracking-[0.12em] text-muted-foreground">
                                    TRANSPORT INTELLIGENCE
                                </p>
                            </div>
                        )}
                    </Link>

                    {/* Mobile close button */}
                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        aria-label="Close navigation"
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-sidebar-accent hover:text-primary md:hidden"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Sidebar controls */}
                <div className="hidden items-center justify-center px-3 py-4 md:flex">
                    <button
                        type="button"
                        onClick={() => setExpanded(!expanded)}
                        aria-label={
                            expanded ? "Collapse sidebar" : "Expand sidebar"
                        }
                        className="flex size-10 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-sidebar-accent hover:text-primary"
                    >
                        {expanded ? (
                            <PanelLeftClose size={19} />
                        ) : (
                            <Menu size={20} />
                        )}
                    </button>
                </div>

                {/* Navigation links */}
                <nav className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-3 pb-5 pt-4 md:pt-0">

                    {groups.map((group) => {
                        const items = navigation.filter(
                            (item) => item.group === group
                        );

                        return (
                            <div key={group} className="space-y-2">

                                {(expanded || mobileOpen) && (
                                    <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                                        {group}
                                    </p>
                                )}

                                {items.map((item) => {
                                    const active = pathname === item.href;
                                    const Icon = item.icon;

                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            title={
                                                !expanded && !mobileOpen
                                                    ? item.label
                                                    : undefined
                                            }
                                            onClick={() => setMobileOpen(false)}
                                            className={`
                                                flex h-10 items-center gap-3 rounded-lg px-3
                                                text-sm transition-colors
                                                ${
                                                    active
                                                        ? "bg-primary/10 font-medium text-primary"
                                                        : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                                                }
                                                ${
                                                    !expanded && !mobileOpen
                                                        ? "md:justify-center"
                                                        : ""
                                                }
                                            `}
                                        >
                                            <Icon size={19} className="shrink-0" />

                                            {(expanded || mobileOpen) && (
                                                <span className="truncate">
                                                    {item.label}
                                                </span>
                                            )}

                                            {active && (expanded || mobileOpen) && (
                                                <span className="ml-auto size-1.5 shrink-0 rounded-full bg-primary" />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        );
                    })}
                </nav>

                {/* Sidebar footer */}
                <div className="shrink-0 border-t border-sidebar-border p-4">
                    <div
                        className={`flex items-center gap-3 ${
                            !expanded && !mobileOpen
                                ? "md:justify-center"
                                : ""
                        }`}
                    >
                        <div className="relative size-9 shrink-0 overflow-hidden rounded-full">
                            <Image
                                src="/cloudpulse-logo.png"
                                alt="CloudPulse"
                                fill
                                sizes="36px"
                                className="object-contain"
                            />
                        </div>

                        {(expanded || mobileOpen) && (
                            <div className="min-w-0">
                                <p className="text-xs font-semibold text-foreground">
                                    CloudPulse
                                </p>
                                <p className="text-[10px] text-muted-foreground">
                                    SEQ Analytics Platform
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </aside>

            {/* Main application area */}
            <div
                className={`
                    min-w-0 min-h-screen
                    transition-[margin] duration-300
                    ${
                        expanded
                            ? "md:ml-64"
                            : "md:ml-[76px]"
                    }
                `}
            >

                {/* Header */}
                <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-6">

                    <div className="flex min-w-0 items-center gap-3">

                        {/* Mobile menu button */}
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Open navigation menu"
                            className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition hover:bg-sidebar-accent hover:text-primary md:hidden"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-foreground">
                                {currentPage}
                            </p>

                            <p className="mt-0.5 hidden truncate text-xs text-muted-foreground sm:block">
                                South East Queensland · Scheduled transport analytics
                            </p>
                        </div>
                    </div>

                    {/* Dataset status */}
                    <div className="hidden shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3 py-2 sm:flex">
                        <span className="size-2 rounded-full bg-emerald-400" />
                        <span className="text-xs text-muted-foreground">
                            Dataset available
                        </span>
                    </div>
                </header>

                {/* Page content */}
                <main className="min-h-[calc(100vh-76px)] min-w-0 p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
