
from pathlib import Path
from zipfile import BadZipFile, ZipFile

import pandas as pd

GTFS_FILE = Path("data/raw/SEQ_SCH_GTFS.zip")


def read_column(archive: ZipFile, filename: str, column: str) -> set:
    with archive.open(filename) as file:
        df = pd.read_csv(file, usecols=[column], dtype=str)

    return set(df[column].dropna())


def check_relationship(
    parent_values: set,
    child_values: set,
    relationship: str,
) -> int:
    missing = child_values - parent_values

    print(f"\n{relationship}")
    print(f"Unmatched values: {len(missing):,}")

    if missing:
        print(f"Examples: {list(missing)[:5]}")
    else:
        print("PASS: All references matched")

    return len(missing)


def run_gtfs_checks(gtfs_file=GTFS_FILE) -> dict:
    """Check referential integrity in the GTFS ZIP and return results."""

    gtfs_file = Path(gtfs_file)

    if not gtfs_file.exists():
        raise FileNotFoundError(f"GTFS source file not found: {gtfs_file}")

    results = {}

    with ZipFile(gtfs_file, "r") as archive:
        agency_ids = read_column(archive, "agency.txt", "agency_id")
        route_ids = read_column(archive, "routes.txt", "route_id")
        trip_routes = read_column(archive, "trips.txt", "route_id")
        route_agencies = read_column(archive, "routes.txt", "agency_id")

        trip_ids = read_column(archive, "trips.txt", "trip_id")
        stop_time_trips = read_column(archive, "stop_times.txt", "trip_id")

        stop_ids = read_column(archive, "stops.txt", "stop_id")
        stop_time_stops = read_column(archive, "stop_times.txt", "stop_id")

        service_ids = (
            read_column(archive, "calendar.txt", "service_id")
            | read_column(archive, "calendar_dates.txt", "service_id")
        )

        trip_services = read_column(archive, "trips.txt", "service_id")

        relationships = [
            (
                "routes.agency_id -> agency.agency_id",
                agency_ids,
                route_agencies,
            ),
            (
                "trips.route_id -> routes.route_id",
                route_ids,
                trip_routes,
            ),
            (
                "stop_times.trip_id -> trips.trip_id",
                trip_ids,
                stop_time_trips,
            ),
            (
                "stop_times.stop_id -> stops.stop_id",
                stop_ids,
                stop_time_stops,
            ),
            (
                "trips.service_id -> calendar/calendar_dates.service_id",
                service_ids,
                trip_services,
            ),
        ]

        for name, parent_values, child_values in relationships:
            unmatched = check_relationship(
                parent_values,
                child_values,
                name,
            )

            results[name] = unmatched

    return results


def validate_gtfs() -> bool:
    print("CLOUDPULSE - REFERENTIAL INTEGRITY")
    print("=" * 50)

    results = run_gtfs_checks()

    failures = sum(results.values())

    print("\n" + "=" * 50)
    print(f"Total unmatched references: {failures:,}")

    if failures == 0:
        print("GTFS REFERENTIAL INTEGRITY PASSED")
        return True

    print("GTFS REFERENTIAL INTEGRITY FAILED")
    return False


if __name__ == "__main__":
    try:
        success = validate_gtfs()

        if not success:
            raise SystemExit(1)

    except (FileNotFoundError, BadZipFile, KeyError, ValueError) as error:
        print(f"\nGTFS VALIDATION ERROR: {error}")
        raise SystemExit(1) from error
