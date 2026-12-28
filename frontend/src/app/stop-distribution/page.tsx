
import { AppShell } from "@/components/dashboard/app-shell";
import { StopDistributionMapLoader } from "@/components/dashboard/charts/stop-distribution-map-loader";
import { StopDistributionChart } from "@/components/dashboard/charts/stop-distribution-chart";
import {
    Activity,
    MapPin,
    MapPinned,
    Network,
    Layers3,
} from "lucide-react";

const stats = [
    {
        label: "Ordinary Stops",
        value: "17,010",
        description: "Geographic locations mapped",
        icon: MapPin,
    },
    {
        label: "Occupied Grid Cells",
        value: "2,001",
        description: "Using 0.012° grid resolution",
        icon: Layers3,
    },
    {
        label: "Highest Cell Concentration",
        value: "93",
        description: "Stops in one geographic cell",
        icon: Activity,
    },
    {
        label: "Coordinate Coverage",
        value: "100%",
        description: "All stops have valid coordinates",
        icon: MapPinned,
    },
];

export default function StopDistributionPage() {
    return (
        <AppShell>
            <div className="space-y-8 px-5 py-8 sm:px-8 lg:px-10">

                {/* Page heading */}
                <section className="space-y-3">
                    <div className="flex items-center gap-2 text-sm font-medium text-cyan-400">
                        <MapPinned className="h-4 w-4" />
                        GEOGRAPHIC ANALYTICS
                    </div>

                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                            Stop Distribution
                        </h1>
                        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
                            Explore the geographic distribution of ordinary
                            public transport stops across South East
                            Queensland. Examine spatial concentration,
                            geographic coverage and the distribution of
                            stops served by individual routes.
                        </p>
                    </div>
                </section>

                {/* Geographic statistics */}
                <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.label}
                                className="rounded-xl border border-white/5 bg-[#172A43] p-5"
                            >
                                <div className="flex items-center justify-between">
                                    <p className="text-sm text-slate-400">
                                        {stat.label}
                                    </p>
                                    <Icon className="h-5 w-5 text-cyan-400" />
                                </div>

                                <p className="mt-4 break-words text-2xl font-bold tracking-tight text-white">
                                    {stat.value}
                                </p>

                                <p className="mt-2 text-xs text-slate-500">
                                    {stat.description}
                                </p>
                            </div>
                        );
                    })}
                </section>

                {/* Geographic map */}
                <section className="space-y-4">
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-white">
                                Geographic Stop Map
                            </h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Explore geographic stop concentration and
                                individual stop locations across the SEQ network.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Activity className="h-4 w-4 text-cyan-400" />
                            WGS84 geographic coordinates
                        </div>
                    </div>

                    <div className="overflow-hidden rounded-xl border border-white/5 bg-[#172A43] p-2 sm:p-3">
                        <StopDistributionMapLoader />
                    </div>
                </section>

                {/* Route stop distribution treemap */}
                <section className="space-y-4">
                    <div>
                        <div className="flex items-center gap-2">
                            <Network className="h-5 w-5 text-cyan-400" />
                            <h2 className="text-xl font-semibold text-white">
                                Route Stop Distribution
                            </h2>
                        </div>
                        <p className="mt-1 text-sm text-slate-400">
                            Compare the number of distinct stops served by
                            the highest-coverage routes in the network.
                        </p>
                    </div>

                    <div className="h-[680px] min-h-0 w-full min-w-0">
                        <StopDistributionChart />
                    </div>
                </section>

                {/* Methodology */}
                <section className="rounded-xl border border-white/5 bg-[#172A43] p-6">
                    <h2 className="text-lg font-semibold text-white">
                        Geographic Data & Methodology
                    </h2>

                    <div className="mt-4 grid gap-6 md:grid-cols-2">
                        <div className="space-y-2">
                            <h3 className="text-sm font-semibold text-cyan-400">
                                Data Scope
                            </h3>
                            <p className="text-sm leading-6 text-slate-400">
                                The map includes 17,010 ordinary stops
                                identified in the processed SEQ GTFS dataset.
                                Parent stations and other non-ordinary stop
                                records are excluded from this geographic
                                analysis.
                            </p>
                        </div>

                        <div className="space-y-2">
                            <h3 className="text-sm font-semibold text-cyan-400">
                                Coordinate Validation
                            </h3>
                            <p className="text-sm leading-6 text-slate-400">
                                Each mapped stop has a valid latitude and
                                longitude. Coordinates use the WGS84
                                geographic reference system.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Data source */}
                <section className="border-t border-white/5 pt-5">
                    <p className="text-xs leading-5 text-slate-500">
                        Data source: TransLink South East Queensland GTFS
                        scheduled transport feed. Geographic coordinates
                        are sourced from the processed stop summary dataset.
                    </p>
                </section>

            </div>
        </AppShell>
    );
}
