from pathlib import Path

import duckdb

SILVER_DIR = Path("data/silver")
GOLD_DIR = Path("data/gold")


def get_path(directory: Path, filename: str) -> str:
    path = (directory / filename).resolve()
    return path.as_posix().replace("'", "''")


def run_frequency_transformation() -> None:
    GOLD_DIR.mkdir(parents=True, exist_ok=True)

    stop_times = get_path(SILVER_DIR, "stop_times.parquet")
    trips = get_path(SILVER_DIR, "trips.parquet")
    routes = get_path(SILVER_DIR, "routes.parquet")

    output = get_path(GOLD_DIR, "route_hourly_frequency.parquet")

    connection = duckdb.connect(database=":memory:")

    query = f"""
        WITH ranked_departures AS (
            SELECT
                st.trip_id,
                st.departure_seconds,
                st.stop_sequence,
                t.route_id,
                t.service_id,

                ROW_NUMBER() OVER (
                    PARTITION BY st.trip_id
                    ORDER BY st.stop_sequence
                ) AS stop_rank

            FROM read_parquet('{stop_times}') st

            INNER JOIN read_parquet('{trips}') t
                ON st.trip_id = t.trip_id
        ),

        trip_starts AS (
            SELECT
                trip_id,
                route_id,
                service_id,
                departure_seconds,

                FLOOR(departure_seconds / 3600)::INTEGER
                    AS service_hour

            FROM ranked_departures

            WHERE stop_rank = 1
              AND departure_seconds IS NOT NULL
              AND departure_seconds >= 0
        )

        SELECT
            r.route_id,
            r.route_short_name,
            r.route_long_name,
            ts.service_hour,

            COUNT(*) AS scheduled_trip_definitions,

            COUNT(DISTINCT ts.service_id)
                AS represented_service_count

        FROM trip_starts ts

        INNER JOIN read_parquet('{routes}') r
            ON ts.route_id = r.route_id

        GROUP BY
            r.route_id,
            r.route_short_name,
            r.route_long_name,
            ts.service_hour

        ORDER BY
            r.route_id,
            ts.service_hour
    """

    try:
        print("CLOUDPULSE - HOURLY DEPARTURE ANALYTICS")
        print("=" * 60)

        connection.execute(
            f"""
            COPY ({query})
            TO '{output}'
            (FORMAT PARQUET, COMPRESSION ZSTD)
            """
        )

        result = connection.execute(
            """
            SELECT
                COUNT(*),
                SUM(scheduled_trip_definitions),
                MIN(service_hour),
                MAX(service_hour)
            FROM read_parquet(?)
            """,
            [str(GOLD_DIR / "route_hourly_frequency.parquet")],
        ).fetchone()

        print(f"Route-hour combinations: {result[0]:,}")
        print(f"Scheduled trip definitions: {result[1]:,}")
        print(f"Earliest service hour: {result[2]}")
        print(f"Latest service hour: {result[3]}")

        print("=" * 60)
        print("HOURLY DEPARTURE ANALYTICS COMPLETE")

    finally:
        connection.close()


if __name__ == "__main__":
    run_frequency_transformation()
