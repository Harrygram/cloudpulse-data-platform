
from pathlib import Path

import duckdb

SILVER_DIR = Path("data/silver")
GOLD_DIR = Path("data/gold")


def validate_gold_metrics() -> bool:
    print("CLOUDPULSE - GOLD METRIC RECONCILIATION")
    print("=" * 60)

    required_files = [
        SILVER_DIR / "trips.parquet",
        SILVER_DIR / "stops.parquet",
        SILVER_DIR / "stop_times.parquet",
        GOLD_DIR / "route_summary.parquet",
        GOLD_DIR / "stop_summary.parquet",
    ]

    missing_files = [
        file for file in required_files
        if not file.exists()
    ]

    if missing_files:
        print("FAILED: Required files are missing:")
        for file in missing_files:
            print(f"  - {file}")
        return False

    connection = duckdb.connect(database=":memory:")

    trips = (SILVER_DIR / "trips.parquet").as_posix()
    stops = (SILVER_DIR / "stops.parquet").as_posix()
    stop_times = (SILVER_DIR / "stop_times.parquet").as_posix()

    route_gold = (GOLD_DIR / "route_summary.parquet").as_posix()
    stop_gold = (GOLD_DIR / "stop_summary.parquet").as_posix()

    try:
        # ROUTE SUMMARY
        route_result = connection.execute(
            """
            WITH expected AS (
                SELECT
                    route_id,
                    COUNT(DISTINCT trip_id) AS trip_count,
                    COUNT(DISTINCT service_id) AS service_count,
                    COUNT(DISTINCT shape_id) AS shape_count
                FROM read_parquet(?)
                GROUP BY route_id
            ),
            actual AS (
                SELECT *
                FROM read_parquet(?)
            )
            SELECT COUNT(*)
            FROM expected e
            FULL OUTER JOIN actual a USING (route_id)
            WHERE
                e.route_id IS NULL
                OR a.route_id IS NULL
                OR e.trip_count IS DISTINCT FROM a.scheduled_trip_count
                OR e.service_count IS DISTINCT FROM a.distinct_service_count
                OR e.shape_count IS DISTINCT FROM a.distinct_shape_count
            """,
            [trips, route_gold],
        ).fetchone()[0]

        print("\nROUTE SUMMARY")
        print(f"Mismatched routes: {route_result:,}")
        print("PASS" if route_result == 0 else "FAIL")

        # STOP SUMMARY
        stop_result = connection.execute(
            """
            WITH expected AS (
                SELECT
                    s.stop_id,
                    COUNT(st.trip_id) AS visit_count,
                    COUNT(DISTINCT t.route_id) AS route_count,
                    COUNT(DISTINCT st.trip_id) AS trip_count
                FROM read_parquet(?) s
                LEFT JOIN read_parquet(?) st
                    ON s.stop_id = st.stop_id
                LEFT JOIN read_parquet(?) t
                    ON st.trip_id = t.trip_id
                GROUP BY s.stop_id
            ),
            actual AS (
                SELECT *
                FROM read_parquet(?)
            )
            SELECT COUNT(*)
            FROM expected e
            FULL OUTER JOIN actual a USING (stop_id)
            WHERE
                e.stop_id IS NULL
                OR a.stop_id IS NULL
                OR e.visit_count IS DISTINCT FROM a.scheduled_stop_visit_count
                OR e.route_count IS DISTINCT FROM a.distinct_route_count
                OR e.trip_count IS DISTINCT FROM a.distinct_trip_count
            """,
            [stops, stop_times, trips, stop_gold],
        ).fetchone()[0]

        print("\nSTOP SUMMARY")
        print(f"Mismatched stops: {stop_result:,}")
        print("PASS" if stop_result == 0 else "FAIL")

        print("\n" + "=" * 60)

        success = route_result == 0 and stop_result == 0

        if success:
            print("GOLD METRIC RECONCILIATION PASSED")
        else:
            print("GOLD METRIC RECONCILIATION FAILED")

        return success

    finally:
        connection.close()


if __name__ == "__main__":
    success = validate_gold_metrics()

    if not success:
        raise SystemExit(1)
