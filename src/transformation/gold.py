from pathlib import Path

import duckdb

SILVER_DIR = Path("data/silver")
GOLD_DIR = Path("data/gold")


def parquet_path(table_name: str) -> str:
    path = (SILVER_DIR / f"{table_name}.parquet").resolve()
    return path.as_posix().replace("'", "''")


def output_path(table_name: str) -> str:
    path = (GOLD_DIR / f"{table_name}.parquet").resolve()
    return path.as_posix().replace("'", "''")


TRANSFORMATIONS = {
    "route_summary": f"""
        SELECT
            r.route_id,
            r.agency_id,
            r.route_short_name,
            r.route_long_name,
            r.route_type,

            COUNT(DISTINCT t.trip_id) AS scheduled_trip_count,
            COUNT(DISTINCT t.service_id) AS distinct_service_count,
            COUNT(DISTINCT t.shape_id) AS distinct_shape_count

        FROM read_parquet('{parquet_path("routes")}') r

        LEFT JOIN read_parquet('{parquet_path("trips")}') t
            ON r.route_id = t.route_id

        GROUP BY
            r.route_id,
            r.agency_id,
            r.route_short_name,
            r.route_long_name,
            r.route_type
    """,
    "stop_summary": f"""
        SELECT
            s.stop_id,
            s.stop_name,
            s.stop_lat,
            s.stop_lon,
            s.location_type,

            COUNT(st.trip_id) AS scheduled_stop_visit_count,
            COUNT(DISTINCT t.route_id) AS distinct_route_count,
            COUNT(DISTINCT st.trip_id) AS distinct_trip_count

        FROM read_parquet('{parquet_path("stops")}') s

        LEFT JOIN read_parquet('{parquet_path("stop_times")}') st
            ON s.stop_id = st.stop_id

        LEFT JOIN read_parquet('{parquet_path("trips")}') t
            ON st.trip_id = t.trip_id

        GROUP BY
            s.stop_id,
            s.stop_name,
            s.stop_lat,
            s.stop_lon,
            s.location_type
    """,
}


def run_gold_transformation() -> None:
    GOLD_DIR.mkdir(parents=True, exist_ok=True)

    connection = duckdb.connect(database=":memory:")

    try:
        print("CLOUDPULSE - GOLD TRANSFORMATION")
        print("=" * 55)

        for table_name, query in TRANSFORMATIONS.items():
            destination = output_path(table_name)

            connection.execute(
                f"""
                COPY ({query})
                TO '{destination}'
                (FORMAT PARQUET, COMPRESSION ZSTD)
                """
            )

            row_count = connection.execute(
                "SELECT COUNT(*) FROM read_parquet(?)",
                [str(GOLD_DIR / f"{table_name}.parquet")],
            ).fetchone()[0]

            print(f"{table_name:<25} {row_count:>12,} rows")

        print("=" * 55)
        print("GOLD TRANSFORMATION COMPLETE")

    finally:
        connection.close()


if __name__ == "__main__":
    run_gold_transformation()
