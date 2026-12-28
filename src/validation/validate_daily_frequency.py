
from pathlib import Path

import duckdb

SILVER_DIR = Path("data/silver")
GOLD_DIR = Path("data/gold")


def validate_daily_frequency() -> bool:
    connection = duckdb.connect(database=":memory:")

    try:
        calendar = (SILVER_DIR / "calendar.parquet").as_posix()
        exceptions = (SILVER_DIR / "calendar_dates.parquet").as_posix()
        stop_times = (SILVER_DIR / "stop_times.parquet").as_posix()
        trips = (SILVER_DIR / "trips.parquet").as_posix()
        gold = (GOLD_DIR / "route_daily_frequency.parquet").as_posix()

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
            SELECT service_id, date AS service_date
            FROM read_parquet('{exceptions}')
            WHERE exception_type = 1
        ),

        candidate_dates AS (
            SELECT * FROM base_dates
            UNION ALL
            SELECT * FROM added_dates
        ),

        active_dates AS (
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

        ranked AS (
            SELECT
                trip_id,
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
                FLOOR(r.departure_seconds / 3600)::INTEGER
                    AS service_hour
            FROM ranked r
            JOIN read_parquet('{trips}') t
                ON r.trip_id = t.trip_id
            WHERE r.stop_rank = 1
              AND r.departure_seconds IS NOT NULL
              AND r.departure_seconds >= 0
        ),

        expected AS (
            SELECT
                ts.route_id,
                a.service_date,
                ts.service_hour,
                COUNT(DISTINCT ts.trip_id)
                    AS expected_departures,
                COUNT(DISTINCT ts.service_id)
                    AS expected_services
            FROM trip_starts ts
            JOIN active_dates a
                ON ts.service_id = a.service_id
            GROUP BY
                ts.route_id,
                a.service_date,
                ts.service_hour
        ),

        actual AS (
            SELECT
                route_id,
                service_date,
                service_hour,
                scheduled_departure_count,
                represented_service_count
            FROM read_parquet('{gold}')
        ),

        comparison AS (
            SELECT
                e.route_id AS expected_route,
                a.route_id AS actual_route,
                e.service_date AS expected_date,
                a.service_date AS actual_date,
                e.service_hour AS expected_hour,
                a.service_hour AS actual_hour,
                e.expected_departures,
                a.scheduled_departure_count,
                e.expected_services,
                a.represented_service_count
            FROM expected e
            FULL OUTER JOIN actual a
                ON e.route_id = a.route_id
               AND e.service_date = a.service_date
               AND e.service_hour = a.service_hour
        )

        SELECT
            COUNT(*) AS compared_groups,
            COUNT(*) FILTER (
                WHERE expected_route IS NULL
            ) AS unexpected_gold_groups,
            COUNT(*) FILTER (
                WHERE actual_route IS NULL
            ) AS missing_gold_groups,
            COUNT(*) FILTER (
                WHERE expected_departures
                    IS DISTINCT FROM scheduled_departure_count
            ) AS departure_mismatches,
            COUNT(*) FILTER (
                WHERE expected_services
                    IS DISTINCT FROM represented_service_count
            ) AS service_mismatches
        FROM comparison
        """

        result = connection.execute(query).fetchone()

        totals = connection.execute(f"""
            SELECT
                COUNT(*) AS gold_groups,
                SUM(scheduled_departure_count) AS total_departures,
                COUNT(DISTINCT service_date) AS operating_dates,
                COUNT(DISTINCT route_id) AS unique_routes,
                MIN(service_hour) AS min_hour,
                MAX(service_hour) AS max_hour
            FROM read_parquet('{gold}')
        """).fetchone()

        duplicate_groups = connection.execute(f"""
            SELECT
                COUNT(*) - COUNT(DISTINCT (
                    route_id, service_date, service_hour
                ))
            FROM read_parquet('{gold}')
        """).fetchone()[0]

        print("CLOUDPULSE - DAILY FREQUENCY VALIDATION")
        print("=" * 60)

        print(f"Gold groups: {totals[0]:,}")
        print(f"Scheduled departures: {totals[1]:,}")
        print(f"Operating dates: {totals[2]}")
        print(f"Unique routes: {totals[3]:,}")
        print(f"Service hour range: {totals[4]} to {totals[5]}")

        print("\nRECONCILIATION RESULTS")
        print(f"Compared groups: {result[0]:,}")
        print(f"Unexpected Gold groups: {result[1]}")
        print(f"Missing Gold groups: {result[2]}")
        print(f"Departure mismatches: {result[3]}")
        print(f"Service-count mismatches: {result[4]}")
        print(f"Duplicate groups: {duplicate_groups}")

        checks = [
            ("All groups reconciled", result[1] == 0 and result[2] == 0),
            ("Departure counts match", result[3] == 0),
            ("Service counts match", result[4] == 0),
            ("No duplicate groups", duplicate_groups == 0),
            (
                "Valid service-hour range",
                totals[4] is not None
                and totals[5] is not None
                and totals[4] >= 0
                and totals[5] <= 48,
            ),
        ]

        print("\nCHECK RESULTS")

        for description, passed in checks:
            print(f"{'PASS' if passed else 'FAIL'}: {description}")

        print("\n" + "=" * 60)

        if all(passed for _, passed in checks):
            print("DAILY FREQUENCY VALIDATION PASSED")
            return True

        print("DAILY FREQUENCY VALIDATION FAILED")
        return False

    finally:
        connection.close()


if __name__ == "__main__":
    success = validate_daily_frequency()

    if not success:
        raise SystemExit(1)
