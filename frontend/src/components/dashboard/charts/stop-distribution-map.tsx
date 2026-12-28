
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    CircleMarker,
    MapContainer,
    Popup,
    TileLayer,
    useMap,
} from "react-leaflet";
import L from "leaflet";

type Stop = {
    stop_id: string;
    stop_name: string;
    stop_lat: number;
    stop_lon: number;
};

type StopDistributionResponse = {
    metadata: {
        title: string;
        description: string;
        total_stops: number;
        coordinate_system: string;
    };
    stops: Stop[];
};

type MapMode = "density" | "points";

const SEQ_CENTER: [number, number] = [-27.35, 153.05];

const DENSITY_ZONES = [
    {
        name: "High concentration",
        color: "#F97316",
        min: 0.75,
    },
    {
        name: "Moderate concentration",
        color: "#38BDF8",
        min: 0.35,
    },
    {
        name: "Lower concentration",
        color: "#6366F1",
        min: 0,
    },
];

function MapBounds({ stops }: { stops: Stop[] }) {
    const map = useMap();

    useEffect(() => {
        if (!stops.length) return;

        const bounds = L.latLngBounds(
            stops.map((stop) => [stop.stop_lat, stop.stop_lon])
        );

        map.fitBounds(bounds, { padding: [35, 35] });
    }, [map, stops]);

    return null;
}

export function StopDistributionMap() {
    const [data, setData] =
        useState<StopDistributionResponse | null>(null);

    const [mode, setMode] = useState<MapMode>("density");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function loadStops() {
            try {
                const response = await fetch(
                    "/data/stop_distribution.json"
                );

                if (!response.ok) {
                    throw new Error("Unable to load stop distribution data.");
                }

                const result: StopDistributionResponse =
                    await response.json();

                setData(result);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong."
                );
            } finally {
                setLoading(false);
            }
        }

        loadStops();
    }, []);

    const stops = useMemo(
        () => data?.stops ?? [],
        [data]
    );

    const sampledStops = useMemo(() => {
        if (stops.length <= 2500) return stops;

        const interval = Math.ceil(stops.length / 2500);

        return stops.filter((_, index) => index % interval === 0);
    }, [stops]);

    const densityStops = useMemo(() => {
        const grid = new Map<
            string,
            { lat: number; lon: number; count: number }
        >();

        const cellSize = 0.012;

        stops.forEach((stop) => {
            const latCell = Math.floor(stop.stop_lat / cellSize);
            const lonCell = Math.floor(stop.stop_lon / cellSize);
            const key = `${latCell}:${lonCell}`;

            const existing = grid.get(key);

            if (existing) {
                existing.count += 1;
            } else {
                grid.set(key, {
                    lat: (latCell + 0.5) * cellSize,
                    lon: (lonCell + 0.5) * cellSize,
                    count: 1,
                });
            }
        });

        const cells = Array.from(grid.values());
        const maxCount = Math.max(
            ...cells.map((cell) => cell.count),
            1
        );

        return cells.map((cell) => ({
            ...cell,
            intensity: cell.count / maxCount,
        }));
    }, [stops]);

    if (loading) {
        return (
            <div className="flex h-[520px] items-center justify-center rounded-xl border border-white/5 bg-[#172A43]">
                <p className="text-sm text-slate-400">
                    Loading geographic stop data...
                </p>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="flex h-[520px] items-center justify-center rounded-xl border border-red-500/20 bg-[#172A43] p-6 text-center">
                <p className="text-sm text-red-300">
                    {error || "No geographic data available."}
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-[#172A43]">
            <div className="flex flex-col gap-4 border-b border-white/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm font-semibold text-white">
                        South East Queensland Stop Map
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                        Geographic distribution of {stops.length.toLocaleString("en-AU")} ordinary stops
                    </p>
                </div>

                <div className="flex rounded-lg border border-white/10 bg-[#0B1729] p-1">
                    <button
                        onClick={() => setMode("density")}
                        className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                            mode === "density"
                                ? "bg-sky-500 text-white"
                                : "text-slate-400 hover:text-white"
                        }`}
                    >
                        Density
                    </button>

                    <button
                        onClick={() => setMode("points")}
                        className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                            mode === "points"
                                ? "bg-sky-500 text-white"
                                : "text-slate-400 hover:text-white"
                        }`}
                    >
                        Individual stops
                    </button>
                </div>
            </div>

            <div className="relative h-[520px] w-full">
                <MapContainer
                    center={SEQ_CENTER}
                    zoom={8}
                    scrollWheelZoom
                    className="z-0 h-full w-full"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <MapBounds stops={stops} />

                    {mode === "density" &&
                        densityStops.map((cell, index) => (
                            <CircleMarker
                                key={index}
                                center={[cell.lat, cell.lon]}
                                radius={Math.min(
                                    5 + cell.count * 0.55,
                                    22
                                )}
                                pathOptions={{
                                    color: "#0B1729",
                                    weight: 1,
                                    fillColor:
                                        cell.intensity >= 0.75
                                            ? "#F97316"
                                            : cell.intensity >= 0.35
                                                ? "#38BDF8"
                                                : "#6366F1",
                                    fillOpacity: 0.25 + cell.intensity * 0.55,
                                }}
                            >
                                <Popup>
                                    <div className="text-sm">
                                        <strong>Stop concentration</strong>
                                        <br />
                                        {cell.count} stops in this area
                                    </div>
                                </Popup>
                            </CircleMarker>
                        ))}

                    {mode === "points" &&
                        sampledStops.map((stop) => (
                            <CircleMarker
                                key={stop.stop_id}
                                center={[stop.stop_lat, stop.stop_lon]}
                                radius={4}
                                pathOptions={{
                                    color: "#0B1729",
                                    weight: 1,
                                    fillColor: "#38BDF8",
                                    fillOpacity: 0.8,
                                }}
                            >
                                <Popup>
                                    <div className="min-w-[180px] text-sm">
                                        <strong>{stop.stop_name}</strong>
                                        <p className="mt-1">
                                            Stop ID: {stop.stop_id}
                                        </p>
                                        <p>
                                            Coordinates:{" "}
                                            {stop.stop_lat.toFixed(5)},{" "}
                                            {stop.stop_lon.toFixed(5)}
                                        </p>
                                    </div>
                                </Popup>
                            </CircleMarker>
                        ))}
                </MapContainer>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/5 px-4 py-3">
                <div className="flex flex-wrap gap-4">
                    {DENSITY_ZONES.map((zone) => (
                        <div
                            key={zone.name}
                            className="flex items-center gap-2"
                        >
                            <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: zone.color }}
                            />
                            <span className="text-[11px] text-slate-400">
                                {zone.name}
                            </span>
                        </div>
                    ))}
                </div>

                <p className="text-[11px] text-slate-500">
                    {mode === "density"
                        ? `${densityStops.length.toLocaleString("en-AU")} geographic grid cells`
                        : `${sampledStops.length.toLocaleString("en-AU")} sampled stops displayed`}
                </p>
            </div>
        </div>
    );
}
