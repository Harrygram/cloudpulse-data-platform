from pathlib import Path

import duckdb

BRONZE_DIR = Path("data/bronze")
SILVER_DIR = Path("data/silver")


EXPECTED_TYPES = {
    "calendar": {
        "monday": "BOOLEAN",
        "tuesday": "BOOLEAN",
        "start_date": "DATE",
        "end_date": "DATE",
    },
    "calendar_dates": {
        "date": "DATE",
        "exception_type": "INTEGER",
    },
    "feed_info": {
        "feed_start_date": "DATE",
        "feed_end_date": "DATE",
    },
    "routes": {
        "route_type": "INTEGER",
    },
    "shapes": {
        "shape_pt_lat": "DOUBLE",
        "shape_pt_lon": "DOUBLE",
        "shape_pt_sequence": "BIGINT",
    },
    "stop_times": {
        "stop_sequence": "BIGINT",
        "pickup_type": "INTEGER",
        "drop_off_type": "INTEGER",
        "timepoint": "INTEGER",
        "arrival_seconds": "BIGINT",
        "departure_seconds": "BIGINT",
    },
    "stops": {
        "stop_lat": "DOUBLE",
        "stop_lon": "DOUBLE",
        "location_type": "INTEGER",
    },
    "trips": {
        "direction_id": "INTEGER",
    },
}


def validate_silver() -> None:
    connection = duckdb.connect(database=":memory:")

    try:
        print("CLOUDPULSE - SILVER VALIDATION")
        print("=" * 60)

        total_rows = 0
        failures = 0

        for bronze_file in sorted(BRONZE_DIR.glob("*.parquet")):
            table_name = bronze_file.stem
            silver_file = SILVER_DIR / f"{table_name}.parquet"

            print(f"\nTable: {table_name}")

            if not silver_file.exists():
                print("FAIL: Silver file missing")
                failures += 1
                continue

            bronze_count = connection.execute(
                "SELECT COUNT(*) FROM read_parquet(?)",
                [str(bronze_file)],
            ).fetchone()[0]

            silver_count = connection.execute(
                "SELECT COUNT(*) FROM read_parquet(?)",
                [str(silver_file)],
            ).fetchone()[0]

            total_rows += silver_count

            if bronze_count == silver_count:
                print(f"PASS: Row count = {silver_count:,}")
            else:
                print(f"FAIL: Bronze = {bronze_count:,}, Silver = {silver_count:,}")
                failures += 1

            schema = connection.execute(
                "DESCRIBE SELECT * FROM read_parquet(?)",
                [str(silver_file)],
            ).fetchall()

            actual_types = {column[0]: column[1] for column in schema}

            for column, expected_type in EXPECTED_TYPES.get(table_name, {}).items():
                actual_type = actual_types.get(column)

                if actual_type == expected_type:
                    print(f"PASS: {column} is {expected_type}")
                else:
                    print(f"FAIL: {column} expected {expected_type}, got {actual_type}")
                    failures += 1

        print("\n" + "=" * 60)
        print(f"Total Silver rows: {total_rows:,}")
        print(f"Validation failures: {failures}")

        if failures == 0:
            print("SILVER VALIDATION PASSED")
        else:
            print("SILVER VALIDATION FAILED")

    finally:
        connection.close()


if __name__ == "__main__":
    validate_silver()
