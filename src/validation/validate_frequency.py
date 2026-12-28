
from pathlib import Path

import duckdb

SILVER_DIR = Path("data/silver")
GOLD_DIR = Path("data/gold")


def validate_frequency() -> bool:
    print("CLOUDPULSE - HOURLY FREQUENCY VALIDATION")
    print("=" * 60)

    required_files = [
        SILVER_DIR / "stop_times.parquet",
        SILVER_DIR / "trips.parquet",
        GOLD_DIR / "route_hourly_frequency.parquet",
    ]

    missing_files = [file for file in required_files if not file.exists()]

    if missing_files:
        print("FAILED: Required files are missing:")
        for file in missing_files:
            print(f"  - {file}")
        return False

    connection = duckdb.connect(database=":memory:")

    try:
        stop_times = (SILVER_DIR / "stop_times.parquet").as_posix()
        trips = (SILVER_DIR / "trips.parquet").as_posix()
        gold = (GOLD_DIR / "route_hourly_frequency.parquet").as_posix()

        query = f"""
        WITH ranked AS (
            SELECT
                st.trip_id,
                st.departure_seconds,
                st.stop_sequence,
                ROW_NUMBER() OVER (
                    PARTITION BY st.trip_id
                    ORDER BY st.stop_sequence
                ) AS stop_rank
            FROM read_parquet('{stop_times}') st
        ),

        expected AS (
            SELECT
                t.route_id,
                FLOOR(r.departure_seconds / 3600)::INTEGER
                    AS service_hour,
                COUNT(*) AS expected_trip_definitions,
                COUNT(DISTINCT t.service_id)
                    AS expected_services
            FROM ranked r
            JOIN read_parquet('{trips}') t
                ON r.trip_id = t.trip_id
            WHERE r.stop_rank = 1
              AND r.departure_seconds IS NOT NULL
              AND r.departure_seconds >= 0
            GROUP BY
                t.route_id,
                service_hour
        ),

        actual AS (
            SELECT
                route_id,
                service_hour,
                scheduled_trip_definitions,
                represented_service_count
            FROM read_parquet('{gold}')
        ),

        comparison AS (
            SELECT
                e.route_id AS expected_route,
                a.route_id AS actual_route,
                e.expected_trip_definitions,
                a.scheduled_trip_definitions,
                e.expected_services,
                a.represented_service_count
            FROM expected e
            FULL OUTER JOIN actual a
                ON e.route_id = a.route_id
               AND e.service_hour = a.service_hour
        )

        SELECT
            COUNT(*) AS compared_groups,
            COUNT(*) FILTER (
                WHERE expected_route IS NULL
            ) AS unexpected_groups,
            COUNT(*) FILTER (
                WHERE actual_route IS NULL
            ) AS missing_groups,
            COUNT(*) FILTER (
                WHERE expected_trip_definitions
                    IS DISTINCT FROM scheduled_trip_definitions
            ) AS trip_mismatches,
            COUNT(*) FILTER (
                WHERE expected_services
                    IS DISTINCT FROM represented_service_count
            ) AS service_mismatches
        FROM comparison
        """

        result = connection.execute(query).fetchone()

        totals = connection.execute(f"""
            SELECT
                COUNT(*),
                SUM(scheduled_trip_definitions),
                MIN(service_hour),
                MAX(service_hour)
            FROM read_parquet('{gold}')
        """).fetchone()

        duplicate_groups = connection.execute(f"""
            SELECT COUNT(*) - COUNT(DISTINCT (route_id, service_hour))
            FROM read_parquet('{gold}')
        """).fetchone()[0]

        print(f"Gold route-hour groups: {totals[0]:,}")
        print(f"Scheduled trip definitions: {totals[1]:,}")
        print(f"Service hour range: {totals[2]} to {totals[3]}")

        print("\nRECONCILIATION RESULTS")
        print(f"Compared groups: {result[0]:,}")
        print(f"Unexpected groups: {result[1]}")
        print(f"Missing groups: {result[2]}")
        print(f"Trip-count mismatches: {result[3]}")
        print(f"Service-count mismatches: {result[4]}")
        print(f"Duplicate groups: {duplicate_groups}")

        checks = [
            ("All route-hour groups reconciled",
             result[1] == 0 and result[2] == 0),
            ("Scheduled trip counts match", result[3] == 0),
            ("Represented service counts match", result[4] == 0),
            ("No duplicate route-hour groups", duplicate_groups == 0),
            (
                "Valid service-hour range",
                totals[2] is not None
                and totals[3] is not None
                and totals[2] >= 0
                and totals[3] <= 48,
            ),
        ]

        print("\nCHECK RESULTS")
        for description, passed in checks:
            print(f"{'PASS' if passed else 'FAIL'}: {description}")

        success = all(passed for _, passed in checks)

        print("\n" + "=" * 60)
        print(
            "HOURLY FREQUENCY VALIDATION PASSED"
            if success
            else "HOURLY FREQUENCY VALIDATION FAILED"
        )

        return success

    finally:
        connection.close()


if __name__ == "__main__":
    if not validate_frequency():
        raise SystemExit(1)
