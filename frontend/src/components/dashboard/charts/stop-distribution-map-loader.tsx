
"use client";

import dynamic from "next/dynamic";

const StopDistributionMap = dynamic(
    () =>
        import("./stop-distribution-map").then(
            (mod) => mod.StopDistributionMap
        ),
    {
        ssr: false,
        loading: () => (
            <div className="flex h-[520px] items-center justify-center rounded-xl border border-white/5 bg-[#172A43]">
                <p className="text-sm text-slate-400">
                    Loading geographic map...
                </p>
            </div>
        ),
    }
);

export function StopDistributionMapLoader() {
    return <StopDistributionMap />;
}
