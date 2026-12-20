from pathlib import Path

import duckdb

SILVER_DIR = Path("data/silver")
GOLD_DIR = Path("data/gold")


def validate_frequency() -> None:
    connection = duckdb.connect(database=":memory:")

    try:
        print("CLOUDPULSE - FREQUENCY VALIDATION")
        print("=" * 60)

        result = connection.execute(
            """
            WITH ranked AS (
                SELECT
                    trip_id,
                    departure_seconds,
                    ROW_NUMBER() OVER (
                        PARTITION BY trip_id
                        ORDER BY stop_sequence
                    ) AS stop_rank
                FROM read_parquet(?)
            ),
            expected AS (
                SELECT COUNT(*) AS trip_count
                FROM ranked
                WHERE stop_rank = 1
                  AND departure_seconds IS NOT NULL
                  AND departure_seconds >= 0
            ),
            actual AS (
                SELECT
                    COUNT(*) AS row_count,
                    SUM(scheduled_trip_definitions) AS trip_count,
                    COUNT(*) - COUNT(DISTINCT (route_id, service_hour))
                        AS duplicate_groups,
                    MIN(service_hour) AS min_hour,
                    MAX(service_hour) AS max_hour
                FROM read_parquet(?)
            )
            SELECT
                expected.trip_count,
                actual.row_count,
                actual.trip_count,
                actual.duplicate_groups,
                actual.min_hour,
                actual.max_hour
            FROM expected, actual
            """,
            [
                str(SILVER_DIR / "stop_times.parquet"),
                str(GOLD_DIR / "route_hourly_frequency.parquet"),
            ],
        ).fetchone()

        expected_trips = result[0]
        groups = result[1]
        actual_trips = result[2]
        duplicate_groups = result[3]
        min_hour = result[4]
        max_hour = result[5]

        print(f"Expected trip definitions: {expected_trips:,}")
        print(f"Gold trip definitions: {actual_trips:,}")
        print(f"Route-hour groups: {groups:,}")
        print(f"Duplicate route-hour groups: {duplicate_groups}")
        print(f"Service hour range: {min_hour} to {max_hour}")

        print("\nCHECK RESULTS")

        checks = [
            ("Trip counts match", expected_trips == actual_trips),
            ("No duplicate route-hour groups", duplicate_groups == 0),
            ("Valid service hour range", min_hour >= 0 and max_hour <= 48),
        ]

        for description, passed in checks:
            print(f"{'PASS' if passed else 'FAIL'}: {description}")

        print("\n" + "=" * 60)

        if all(passed for _, passed in checks):
            print("FREQUENCY VALIDATION PASSED")
        else:
            print("FREQUENCY VALIDATION FAILED")

    finally:
        connection.close()


if __name__ == "__main__":
    validate_frequency()
