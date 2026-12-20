import pytest

from src.validation.validate_gtfs import check_relationship, run_gtfs_checks


def test_routes_reference_existing_agencies():
    agencies = {"A1", "A2"}
    route_agencies = {"A1", "A2"}

    unmatched = check_relationship(
        agencies,
        route_agencies,
        "routes.agency_id -> agency.agency_id",
    )

    assert unmatched == 0


def test_trips_reference_existing_routes():
    routes = {"R1", "R2"}
    trip_routes = {"R1", "R2"}

    unmatched = check_relationship(
        routes,
        trip_routes,
        "trips.route_id -> routes.route_id",
    )

    assert unmatched == 0


def test_stop_times_reference_existing_trips():
    trips = {"T1", "T2"}
    stop_time_trips = {"T1", "T2"}

    unmatched = check_relationship(
        trips,
        stop_time_trips,
        "stop_times.trip_id -> trips.trip_id",
    )

    assert unmatched == 0


def test_stop_times_reference_existing_stops():
    stops = {"ST1", "ST2"}
    stop_time_stops = {"ST1", "ST2"}

    unmatched = check_relationship(
        stops,
        stop_time_stops,
        "stop_times.stop_id -> stops.stop_id",
    )

    assert unmatched == 0


def test_trips_reference_existing_services():
    services = {"S1", "S2", "S3"}
    trip_services = {"S1", "S2", "S3"}

    unmatched = check_relationship(
        services,
        trip_services,
        "trips.service_id -> calendar/calendar_dates.service_id",
    )

    assert unmatched == 0


@pytest.fixture(scope="session")
def gtfs_integrity_results():
    return run_gtfs_checks()


def test_real_gtfs_has_no_unmatched_references(gtfs_integrity_results):
    for relationship, unmatched_count in gtfs_integrity_results.items():
        assert unmatched_count == 0, (
            f"{relationship} has {unmatched_count} unmatched references"
        )
