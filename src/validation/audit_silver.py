from pathlib import Path

import duckdb

SILVER_DIR = Path("data/silver")


def count_rows(connection, file, condition):
    return connection.execute(
        f"""
        SELECT COUNT(*)
        FROM read_parquet(?)
        WHERE {condition}
        """,
        [str(file)],
    ).fetchone()[0]


def run_silver_checks(connection, silver_dir=SILVER_DIR):
    """Run Silver data quality checks and return their results."""

    checks = [
        ("shapes", "Invalid latitude", "shape_pt_lat < -90 OR shape_pt_lat > 90"),
        ("shapes", "Invalid longitude", "shape_pt_lon < -180 OR shape_pt_lon > 180"),
        ("stops", "Invalid latitude", "stop_lat < -90 OR stop_lat > 90"),
        ("stops", "Invalid longitude", "stop_lon < -180 OR stop_lon > 180"),
        ("stop_times", "Negative arrival seconds", "arrival_seconds < 0"),
        ("stop_times", "Negative departure seconds", "departure_seconds < 0"),
    ]

    null_checks = [
        ("shapes", "shape_pt_lat"),
        ("shapes", "shape_pt_lon"),
        ("stops", "stop_lat"),
        ("stops", "stop_lon"),
        ("stop_times", "arrival_seconds"),
        ("stop_times", "departure_seconds"),
        ("calendar", "start_date"),
        ("calendar", "end_date"),
    ]

    results = {
        "invalid_checks": [],
        "null_checks": [],
    }

    for table, description, condition in checks:
        file = silver_dir / f"{table}.parquet"

        invalid_count = count_rows(
            connection,
            file,
            condition,
        )

        results["invalid_checks"].append(
            {
                "table": table,
                "description": description,
                "count": invalid_count,
            }
        )

    for table, column in null_checks:
        file = silver_dir / f"{table}.parquet"

        null_count = count_rows(
            connection,
            file,
            f'"{column}" IS NULL',
        )

        results["null_checks"].append(
            {
                "table": table,
                "column": column,
                "count": null_count,
            }
        )

    return results


def audit_silver():
    connection = duckdb.connect(database=":memory:")

    try:
        results = run_silver_checks(connection)

        print("CLOUDPULSE - SILVER DATA QUALITY AUDIT")
        print("=" * 60)

        for check in results["invalid_checks"]:
            status = "PASS" if check["count"] == 0 else "REVIEW"

            print(
                f"{status}: {check['table']} - "
                f"{check['description']}: {check['count']:,}"
            )

        print("\nNULL VALUE PROFILE")
        print("-" * 60)

        for check in results["null_checks"]:
            print(f"{check['table']}.{check['column']:<25} {check['count']:>12,} NULLs")

        print("\n" + "=" * 60)
        print("DATA QUALITY AUDIT COMPLETE")

    finally:
        connection.close()


if __name__ == "__main__":
    audit_silver()
