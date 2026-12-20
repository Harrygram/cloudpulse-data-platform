import duckdb
import pandas as pd

from src.transformation.silver import TRANSFORMATIONS


def transform_stop_times(data):
    """Run the actual Silver stop_times SQL against sample data."""
    connection = duckdb.connect(":memory:")

    try:
        connection.register("source", data)

        return connection.execute(TRANSFORMATIONS["stop_times"]).df()
    finally:
        connection.close()


def test_gtfs_time_conversion(sample_stop_times):
    """Check normal and extended GTFS times convert correctly."""
    result = transform_stop_times(sample_stop_times)

    assert result["arrival_seconds"].tolist() == [
        28800,
        29700,
        90000,
        91200,
        32400,
    ]

    assert result["departure_seconds"].tolist() == [
        28800,
        29760,
        90000,
        91260,
        32400,
    ]


def test_invalid_gtfs_time_returns_null(sample_stop_times):
    """Invalid time components should produce NULL seconds."""
    sample_stop_times.loc[0, "arrival_time"] = "invalid"
    sample_stop_times.loc[1, "departure_time"] = "08:XX:00"

    result = transform_stop_times(sample_stop_times)

    assert pd.isna(result.loc[0, "arrival_seconds"])
    assert pd.isna(result.loc[1, "departure_seconds"])
