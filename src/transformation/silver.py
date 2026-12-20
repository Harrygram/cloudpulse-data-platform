from pathlib import Path

import duckdb

BRONZE_DIR = Path("data/bronze")
SILVER_DIR = Path("data/silver")


TRANSFORMATIONS = {
    "agency": """
        SELECT *
        FROM source
    """,
    "calendar": """
        SELECT * REPLACE (
            TRY_CAST(NULLIF(monday, '') AS BOOLEAN) AS monday,
            TRY_CAST(NULLIF(tuesday, '') AS BOOLEAN) AS tuesday,
            TRY_CAST(NULLIF(wednesday, '') AS BOOLEAN) AS wednesday,
            TRY_CAST(NULLIF(thursday, '') AS BOOLEAN) AS thursday,
            TRY_CAST(NULLIF(friday, '') AS BOOLEAN) AS friday,
            TRY_CAST(NULLIF(saturday, '') AS BOOLEAN) AS saturday,
            TRY_CAST(NULLIF(sunday, '') AS BOOLEAN) AS sunday,
            TRY_STRPTIME(NULLIF(start_date, ''), '%Y%m%d')::DATE AS start_date,
            TRY_STRPTIME(NULLIF(end_date, ''), '%Y%m%d')::DATE AS end_date
        )
        FROM source
    """,
    "calendar_dates": """
        SELECT * REPLACE (
            TRY_STRPTIME(NULLIF(date, ''), '%Y%m%d')::DATE AS date,
            TRY_CAST(NULLIF(exception_type, '') AS INTEGER) AS exception_type
        )
        FROM source
    """,
    "feed_info": """
        SELECT * REPLACE (
            TRY_STRPTIME(NULLIF(feed_start_date, ''), '%Y%m%d')::DATE AS feed_start_date,
            TRY_STRPTIME(NULLIF(feed_end_date, ''), '%Y%m%d')::DATE AS feed_end_date
        )
        FROM source
    """,
    "routes": """
        SELECT * REPLACE (
            TRY_CAST(NULLIF(route_type, '') AS INTEGER) AS route_type
        )
        FROM source
    """,
    "shapes": """
        SELECT * REPLACE (
            TRY_CAST(NULLIF(shape_pt_lat, '') AS DOUBLE) AS shape_pt_lat,
            TRY_CAST(NULLIF(shape_pt_lon, '') AS DOUBLE) AS shape_pt_lon,
            TRY_CAST(NULLIF(shape_pt_sequence, '') AS BIGINT) AS shape_pt_sequence
        )
        FROM source
    """,
    "stop_times": """
        SELECT * REPLACE (
            TRY_CAST(NULLIF(stop_sequence, '') AS BIGINT) AS stop_sequence,
            TRY_CAST(NULLIF(pickup_type, '') AS INTEGER) AS pickup_type,
            TRY_CAST(NULLIF(drop_off_type, '') AS INTEGER) AS drop_off_type,
            TRY_CAST(NULLIF(timepoint, '') AS INTEGER) AS timepoint
        ),
        (
            TRY_CAST(SPLIT_PART(arrival_time, ':', 1) AS BIGINT) * 3600
            + TRY_CAST(SPLIT_PART(arrival_time, ':', 2) AS BIGINT) * 60
            + TRY_CAST(SPLIT_PART(arrival_time, ':', 3) AS BIGINT)
        ) AS arrival_seconds,
        (
            TRY_CAST(SPLIT_PART(departure_time, ':', 1) AS BIGINT) * 3600
            + TRY_CAST(SPLIT_PART(departure_time, ':', 2) AS BIGINT) * 60
            + TRY_CAST(SPLIT_PART(departure_time, ':', 3) AS BIGINT)
        ) AS departure_seconds
        FROM source
    """,
    "stops": """
        SELECT * REPLACE (
            TRY_CAST(NULLIF(stop_lat, '') AS DOUBLE) AS stop_lat,
            TRY_CAST(NULLIF(stop_lon, '') AS DOUBLE) AS stop_lon,
            TRY_CAST(NULLIF(location_type, '') AS INTEGER) AS location_type
        )
        FROM source
    """,
    "trips": """
        SELECT * REPLACE (
            TRY_CAST(NULLIF(direction_id, '') AS INTEGER) AS direction_id
        )
        FROM source
    """,
}


def run_silver_transformation() -> None:
    SILVER_DIR.mkdir(parents=True, exist_ok=True)

    connection = duckdb.connect(database=":memory:")

    try:
        print("CLOUDPULSE - SILVER TRANSFORMATION")
        print("=" * 55)

        for table_name, query in TRANSFORMATIONS.items():
            source_file = BRONZE_DIR / f"{table_name}.parquet"
            output_file = SILVER_DIR / f"{table_name}.parquet"

            if not source_file.exists():
                raise FileNotFoundError(f"Bronze file not found: {source_file}")

            source_path = source_file.as_posix().replace("'", "''")

            connection.execute(
                f"CREATE OR REPLACE VIEW source AS "
                f"SELECT * FROM read_parquet('{source_path}')"
            )

            output_path = output_file.resolve().as_posix()

            connection.execute(
                f"COPY ({query}) TO '{output_path}' (FORMAT PARQUET, COMPRESSION ZSTD)"
            )

            row_count = connection.execute(
                "SELECT COUNT(*) FROM read_parquet(?)", [str(output_file)]
            ).fetchone()[0]

            print(f"{table_name:<20} {row_count:>12,} rows")

        print("=" * 55)
        print("SILVER TRANSFORMATION COMPLETE")

    finally:
        connection.close()


if __name__ == "__main__":
    run_silver_transformation()
