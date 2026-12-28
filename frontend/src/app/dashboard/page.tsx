
import { AppShell } from "@/components/dashboard/app-shell";
import { OverviewMetrics } from "@/components/dashboard/overview-metrics";

import { HourlyServiceChart } from "@/components/dashboard/charts/hourly-service-chart";
import { RouteFrequencyChart } from "@/components/dashboard/charts/route-frequency-chart";
import { StopVisitsChart } from "@/components/dashboard/charts/stop-visits-chart";
import { RouteCoverageChart } from "@/components/dashboard/charts/route-coverage-chart";
import { StopDistributionChart } from "@/components/dashboard/charts/stop-distribution-chart";
import { RoutePeakChart } from "@/components/dashboard/charts/route-peak-chart";
import { DayComparisonChart } from "@/components/dashboard/charts/day-comparison-chart";
import { RouteConsistencyChart } from "@/components/dashboard/charts/route-consistency-chart";
import { RouteVariabilityChart } from "@/components/dashboard/charts/route-variability-chart";

export default function Home() {
  return (
    <AppShell>
      <section className="mx-auto w-full max-w-[1600px] space-y-6 sm:space-y-8">

        {/* Dashboard heading */}
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wider text-primary sm:text-sm">
            TRANSPORT INTELLIGENCE PLATFORM
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Overview
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Explore scheduled public transport services across South East
            Queensland through route frequency, service patterns and stop
            coverage analytics.
          </p>
        </div>

        {/* Dynamic KPI cards */}
        <OverviewMetrics />

        {/* Analytics charts */}
        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-12">

          {/* Row 1: Hourly service patterns */}
          <div className="relative min-w-0 md:col-span-2 xl:col-span-12 [&>*]:h-full">
            <HourlyServiceChart showExploreLink />
          </div>

          {/* Row 2: Route analytics */}
          <div className="relative min-w-0 xl:col-span-4 [&>*]:h-full">
            <RouteFrequencyChart showExploreLink />
          </div>

          <div className="relative min-w-0 xl:col-span-4 [&>*]:h-full">
            <DayComparisonChart showExploreLink />
          </div>

          <div className="relative min-w-0 xl:col-span-4 [&>*]:h-full">
            <RoutePeakChart showExploreLink />
          </div>

          {/* Row 3: Top stops */}
          <div className="relative min-w-0 md:col-span-2 xl:col-span-12 [&>*]:h-full">
            <StopVisitsChart showExploreLink />
          </div>

          {/* Row 4: Stop and route analytics */}
          <div className="relative min-w-0 xl:col-span-4 [&>*]:h-full">
            <RouteCoverageChart showExploreLink />
          </div>

          <div className="relative min-w-0 xl:col-span-4 [&>*]:h-full">
            <RouteConsistencyChart showExploreLink />
          </div>

          <div className="relative min-w-0 md:col-span-2 xl:col-span-4 [&>*]:h-full">
            <StopDistributionChart showExploreLink />
          </div>

          {/* Row 5: Route performance */}
          <div className="relative min-w-0 md:col-span-2 xl:col-span-12 [&>*]:h-full">
            <RouteVariabilityChart showExploreLink />
          </div>
        </div>

        {/* Data source */}
        <p className="border-t border-border/60 pt-4 text-[11px] leading-5 text-muted-foreground sm:text-xs">
          Source: Translink SEQ scheduled GTFS feed. Coverage: 26 Nov 2026
          to 25 Jan 2027. Data represents scheduled services, not actual
          passenger demand or real-time arrivals.
        </p>

      </section>
    </AppShell>
  );
}
