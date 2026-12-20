import duckdb
import pandas as pd

from src.transformation import gold


def run_gold_query(query):
    """Execute a Gold transformation query in DuckDB."""
    connection = duckdb.connect(":memory:")

    try:
        return connection.execute(query).df()
    finally:
        connection.close()


def test_route_summary_calculates_trip_counts(tmp_path):
    """Check route-level trip, service and shape counts."""

    silver_dir = tmp_path / "silver"
    silver_dir.mkdir()

    routes = pd.DataFrame(
        {
            "route_id": ["R1", "R2"],
            "agency_id": ["A1", "A1"],
            "route_short_name": ["10", "20"],
            "route_long_name": ["City Route", "Airport Route"],
            "route_type": [3, 2],
        }
    )

    trips = pd.DataFrame(
        {
            "trip_id": ["T1", "T2", "T3"],
            "route_id": ["R1", "R1", "R2"],
            "service_id": ["S1", "S1", "S2"],
            "shape_id": ["SH1", "SH1", "SH2"],
        }
    )

    routes.to_parquet(silver_dir / "routes.parquet")
    trips.to_parquet(silver_dir / "trips.parquet")

    # Capture the original paths embedded in the SQL.
    original_routes_path = gold.parquet_path("routes")
    original_trips_path = gold.parquet_path("trips")

    query = gold.TRANSFORMATIONS["route_summary"]

    # Redirect the SQL to the temporary test files.
    query = query.replace(
        original_routes_path, (silver_dir / "routes.parquet").as_posix()
    )

    query = query.replace(
        original_trips_path, (silver_dir / "trips.parquet").as_posix()
    )

    result = run_gold_query(query)

    route_1 = result[result["route_id"] == "R1"].iloc[0]
    route_2 = result[result["route_id"] == "R2"].iloc[0]

    assert route_1["scheduled_trip_count"] == 2
    assert route_1["distinct_service_count"] == 1
    assert route_1["distinct_shape_count"] == 1

    assert route_2["scheduled_trip_count"] == 1


def test_stop_summary_calculates_visit_counts(tmp_path):
    """Check scheduled stop visits and distinct route counts."""

    silver_dir = tmp_path / "silver"
    silver_dir.mkdir()

    stops = pd.DataFrame(
        {
            "stop_id": ["ST1", "ST2"],
            "stop_name": ["Central", "Airport"],
            "stop_lat": [-27.47, -27.38],
            "stop_lon": [153.02, 153.11],
            "location_type": [0, 0],
        }
    )

    stop_times = pd.DataFrame(
        {
            "trip_id": ["T1", "T2", "T3"],
            "stop_id": ["ST1", "ST1", "ST2"],
        }
    )

    trips = pd.DataFrame(
        {
            "trip_id": ["T1", "T2", "T3"],
            "route_id": ["R1", "R2", "R1"],
        }
    )

    stops.to_parquet(silver_dir / "stops.parquet")
    stop_times.to_parquet(silver_dir / "stop_times.parquet")
    trips.to_parquet(silver_dir / "trips.parquet")

    query = gold.TRANSFORMATIONS["stop_summary"]

    for table_name in ["stops", "stop_times", "trips"]:
        original_path = gold.parquet_path(table_name)

        query = query.replace(
            original_path, (silver_dir / f"{table_name}.parquet").as_posix()
        )

    result = run_gold_query(query)

    central = result[result["stop_id"] == "ST1"].iloc[0]
    airport = result[result["stop_id"] == "ST2"].iloc[0]

    assert central["scheduled_stop_visit_count"] == 2
    assert central["distinct_route_count"] == 2
    assert central["distinct_trip_count"] == 2

    assert airport["scheduled_stop_visit_count"] == 1
    assert airport["distinct_route_count"] == 1
