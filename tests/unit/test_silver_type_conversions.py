import duckdb
import pandas as pd

from src.transformation.silver import TRANSFORMATIONS


def transform_table(data, table_name):
    """Run the actual Silver SQL against sample Bronze data."""
    connection = duckdb.connect(":memory:")

    try:
        connection.register("source", data)
        return connection.execute(TRANSFORMATIONS[table_name]).df()
    finally:
        connection.close()


def test_route_type_converts_to_integer(sample_routes):
    result = transform_table(sample_routes, "routes")

    assert result["route_type"].tolist() == [3, 2, 3]
    assert pd.api.types.is_integer_dtype(result["route_type"])


def test_stop_coordinates_convert_to_double(sample_stops):
    result = transform_table(sample_stops, "stops")

    assert pd.api.types.is_float_dtype(result["stop_lat"])
    assert pd.api.types.is_float_dtype(result["stop_lon"])

    assert result.loc[0, "stop_lat"] == -27.4705
    assert result.loc[0, "stop_lon"] == 153.0260


def test_calendar_dates_convert_correctly():
    data = pd.DataFrame(
        {
            "service_id": ["S1", "S2"],
            "monday": ["1", "0"],
            "tuesday": ["1", "1"],
            "wednesday": ["1", "1"],
            "thursday": ["1", "1"],
            "friday": ["1", "1"],
            "saturday": ["0", "0"],
            "sunday": ["0", "0"],
            "start_date": ["20261201", "20261202"],
            "end_date": ["20261231", "20270101"],
        }
    )

    result = transform_table(data, "calendar")

    assert pd.api.types.is_datetime64_any_dtype(result["start_date"])
    assert pd.api.types.is_datetime64_any_dtype(result["end_date"])

    assert str(result.loc[0, "start_date"].date()) == "2026-12-01"
    assert str(result.loc[1, "end_date"].date()) == "2027-01-01"


def test_empty_route_type_becomes_null(sample_routes):
    sample_routes.loc[0, "route_type"] = ""

    result = transform_table(sample_routes, "routes")

    assert pd.isna(result.loc[0, "route_type"])


def test_invalid_stop_coordinates_become_null(sample_stops):
    sample_stops.loc[0, "stop_lat"] = "invalid"
    sample_stops.loc[1, "stop_lon"] = ""

    result = transform_table(sample_stops, "stops")

    assert pd.isna(result.loc[0, "stop_lat"])
    assert pd.isna(result.loc[1, "stop_lon"])


def test_empty_calendar_date_becomes_null():
    data = pd.DataFrame(
        {
            "service_id": ["S1"],
            "monday": ["1"],
            "tuesday": ["1"],
            "wednesday": ["1"],
            "thursday": ["1"],
            "friday": ["1"],
            "saturday": ["0"],
            "sunday": ["0"],
            "start_date": [""],
            "end_date": ["20261231"],
        }
    )

    result = transform_table(data, "calendar")

    assert pd.isna(result.loc[0, "start_date"])
