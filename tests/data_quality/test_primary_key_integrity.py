import pytest

from src.ingestion.profile_gtfs import run_primary_key_checks


@pytest.fixture(scope="session")
def primary_key_results():
    return run_primary_key_checks()


def test_no_duplicate_primary_keys(primary_key_results):
    for filename, result in primary_key_results.items():
        assert result["duplicate_count"] == 0, (
            f"{filename} contains {result['duplicate_count']:,} duplicate primary keys"
        )


def test_no_missing_primary_keys(primary_key_results):
    for filename, result in primary_key_results.items():
        assert result["missing_count"] == 0, (
            f"{filename} contains "
            f"{result['missing_count']:,} rows with missing primary keys"
        )


def test_all_expected_gtfs_tables_are_profiled(primary_key_results):
    expected_tables = {
        "agency.txt",
        "routes.txt",
        "trips.txt",
        "stops.txt",
        "stop_times.txt",
        "calendar.txt",
        "calendar_dates.txt",
        "shapes.txt",
    }

    assert set(primary_key_results.keys()) == expected_tables
