
from datetime import datetime, timezone
from pathlib import Path
import json

import duckdb

SILVER_DIR = Path("data/silver")
REPORT_DIR = Path("reports")
REPORT_FILE = REPORT_DIR / "silver_data_quality_audit.json"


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

        invalid_count = count_rows(connection, file, condition)

        results["invalid_checks"].append({
            "table": table,
            "description": description,
            "count": invalid_count,
            "status": "PASS" if invalid_count == 0 else "FAIL",
        })

    for table, column in null_checks:
        file = silver_dir / f"{table}.parquet"

        null_count = count_rows(
            connection,
            file,
            f'"{column}" IS NULL',
        )

        results["null_checks"].append({
            "table": table,
            "column": column,
            "count": null_count,
            "status": "PASS" if null_count == 0 else "FAIL",
        })

    return results


def audit_silver() -> bool:
    connection = duckdb.connect(database=":memory:")

    try:
        results = run_silver_checks(connection)

        all_checks = (
            results["invalid_checks"] + results["null_checks"]
        )

        passed = sum(
            check["status"] == "PASS"
            for check in all_checks
        )

        failed = len(all_checks) - passed

        success = failed == 0

        report = {
            "project": "CloudPulse",
            "report_type": "silver_data_quality_audit",
            "layer": "silver",
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "overall_status": "PASS" if success else "FAIL",
            "summary": {
                "total_checks": len(all_checks),
                "passed_checks": passed,
                "failed_checks": failed,
            },
            "results": results,
        }

        REPORT_DIR.mkdir(parents=True, exist_ok=True)

        REPORT_FILE.write_text(
            json.dumps(report, indent=4),
            encoding="utf-8",
        )

        print("CLOUDPULSE - SILVER DATA QUALITY AUDIT")
        print("=" * 60)

        for check in results["invalid_checks"]:
            print(
                f"{check['status']}: {check['table']} - "
                f"{check['description']}: {check['count']:,}"
            )

        print("\nNULL VALUE PROFILE")
        print("-" * 60)

        for check in results["null_checks"]:
            print(
                f"{check['table']}.{check['column']:<25} "
                f"{check['count']:>12,} NULLs "
                f"[{check['status']}]"
            )

        print("\n" + "=" * 60)
        print(f"TOTAL CHECKS: {len(all_checks)}")
        print(f"PASSED: {passed}")
        print(f"FAILED: {failed}")
        print(f"OVERALL STATUS: {report['overall_status']}")
        print(f"\nJSON REPORT SAVED: {REPORT_FILE}")

        return success

    finally:
        connection.close()


if __name__ == "__main__":
    success = audit_silver()

    if not success:
        raise SystemExit(1)
