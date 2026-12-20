from pathlib import Path
from zipfile import ZipFile

import pandas as pd

GTFS_FILE = Path("data/raw/SEQ_SCH_GTFS.zip")

PRIMARY_KEYS = {
    "agency.txt": ["agency_id"],
    "routes.txt": ["route_id"],
    "trips.txt": ["trip_id"],
    "stops.txt": ["stop_id"],
    "stop_times.txt": ["trip_id", "stop_sequence"],
    "calendar.txt": ["service_id"],
    "calendar_dates.txt": ["service_id", "date"],
    "shapes.txt": ["shape_id", "shape_pt_sequence"],
}


def run_primary_key_checks(gtfs_file=GTFS_FILE):
    """Check primary-key uniqueness and completeness in GTFS tables."""
    results = {}

    with ZipFile(gtfs_file, "r") as archive:
        for filename, keys in PRIMARY_KEYS.items():
            with archive.open(filename) as file:
                df = pd.read_csv(file, dtype=str)

            results[filename] = {
                "rows": len(df),
                "duplicate_count": int(df.duplicated(subset=keys).sum()),
                "missing_count": int(df[keys].isna().any(axis=1).sum()),
            }

    return results


def profile_gtfs() -> None:
    results = run_primary_key_checks()

    print("CLOUDPULSE - GTFS DATA PROFILE")
    print("=" * 50)

    for filename, result in results.items():
        print(f"\nTable: {filename}")
        print(f"Rows: {result['rows']:,}")
        print(f"Duplicate keys: {result['duplicate_count']:,}")
        print(f"Rows with missing keys: {result['missing_count']:,}")

    print("\n" + "=" * 50)
    print("PROFILE COMPLETE")


if __name__ == "__main__":
    profile_gtfs()
