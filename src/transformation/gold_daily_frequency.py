from pathlib import Path

import duckdb

SILVER_DIR = Path("data/silver")
GOLD_DIR = Path("data/gold")


def build_daily_frequency() -> None:
    GOLD_DIR.mkdir(parents=True, exist_ok=True)

    connection = duckdb.connect(database=":memory:")

    try:
        calendar = (SILVER_DIR / "calendar.parquet").as_posix()
        exceptions = (SILVER_DIR / "calendar_dates.parquet").as_posix()
        stop_times = (SILVER_DIR / "stop_times.parquet").as_posix()
        trips = (SILVER_DIR / "trips.parquet").as_posix()
        routes = (SILVER_DIR / "routes.parquet").as_posix()
        output = (GOLD_DIR / "route_daily_frequency.parquet").as_posix()

        query = f"""
        WITH base_dates AS (
            SELECT
                c.service_id,
                CAST(d.service_date AS DATE) AS service_date
            FROM read_parquet('{calendar}') c
            CROSS JOIN generate_series(
                c.start_date,
                c.end_date,
                INTERVAL 1 DAY
            ) AS d(service_date)
            WHERE CASE EXTRACT(
                ISODOW FROM CAST(d.service_date AS DATE)
            )
                WHEN 1 THEN c.monday
                WHEN 2 THEN c.tuesday
                WHEN 3 THEN c.wednesday
                WHEN 4 THEN c.thursday
                WHEN 5 THEN c.friday
                WHEN 6 THEN c.saturday
                WHEN 7 THEN c.sunday
            END
        ),

        added_dates AS (
            SELECT
                service_id,
                date AS service_date
            FROM read_parquet('{exceptions}')
            WHERE exception_type = 1
        ),

        candidate_dates AS (
            SELECT * FROM base_dates
            UNION ALL
            SELECT * FROM added_dates
        ),

        active_service_dates AS (
            SELECT DISTINCT
                c.service_id,
                c.service_date
            FROM candidate_dates c
            WHERE NOT EXISTS (
                SELECT 1
                FROM read_parquet('{exceptions}') e
                WHERE e.service_id = c.service_id
                  AND e.date = c.service_date
                  AND e.exception_type = 2
            )
        ),

        ranked_departures AS (
            SELECT
                trip_id,
                stop_sequence,
                departure_seconds,
                ROW_NUMBER() OVER (
                    PARTITION BY trip_id
                    ORDER BY stop_sequence
                ) AS stop_rank
            FROM read_parquet('{stop_times}')
        ),

        trip_starts AS (
            SELECT
                t.route_id,
                t.service_id,
                t.trip_id,
                FLOOR(
                    d.departure_seconds / 3600
                )::INTEGER AS service_hour
            FROM ranked_departures d
            JOIN read_parquet('{trips}') t
                ON d.trip_id = t.trip_id
            WHERE d.stop_rank = 1
              AND d.departure_seconds IS NOT NULL
              AND d.departure_seconds >= 0
        )

        SELECT
            ts.route_id,
            r.route_short_name,
            r.route_long_name,
            a.service_date,
            ts.service_hour,
            COUNT(DISTINCT ts.trip_id)
                AS scheduled_departure_count,
            COUNT(DISTINCT ts.service_id)
                AS represented_service_count
        FROM trip_starts ts
        JOIN active_service_dates a
            ON ts.service_id = a.service_id
        JOIN read_parquet('{routes}') r
            ON ts.route_id = r.route_id
        GROUP BY
            ts.route_id,
            r.route_short_name,
            r.route_long_name,
            a.service_date,
            ts.service_hour
        """

        connection.execute(f"""
            COPY ({query})
            TO '{output}'
            (FORMAT PARQUET, COMPRESSION ZSTD)
        """)

        result = connection.execute(f"""
            SELECT
                COUNT(*) AS route_date_hour_groups,
                SUM(scheduled_departure_count) AS total_departures,
                COUNT(DISTINCT service_date) AS operating_dates,
                COUNT(DISTINCT route_id) AS unique_routes,
                MIN(service_hour) AS earliest_service_hour,
                MAX(service_hour) AS latest_service_hour
            FROM read_parquet('{output}')
        """).fetchone()

        print("CLOUDPULSE - DAILY FREQUENCY GOLD")
        print("=" * 60)
        print(f"Route-date-hour groups: {result[0]:,}")
        print(f"Scheduled departures: {result[1]:,}")
        print(f"Operating dates: {result[2]:,}")
        print(f"Unique routes: {result[3]:,}")
        print(f"Service hour range: {result[4]} to {result[5]}")
        print(f"\nOutput: {output}")
        print("\nDAILY FREQUENCY GOLD BUILD SUCCESSFUL")

    finally:
        connection.close()


if __name__ == "__main__":
    build_daily_frequency()
