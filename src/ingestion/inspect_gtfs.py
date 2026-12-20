from pathlib import Path
from zipfile import ZipFile

import pandas as pd

DATA_PATH = Path("data/raw")


def inspect_gtfs() -> None:
    zip_files = list(DATA_PATH.glob("*.zip"))

    if not zip_files:
        raise FileNotFoundError("No GTFS ZIP file found in data/raw")

    gtfs_file = zip_files[0]
    print(f"Inspecting dataset: {gtfs_file.name}")

    with ZipFile(gtfs_file, "r") as archive:
        for filename in archive.namelist():
            if filename.endswith(".txt"):
                with archive.open(filename) as file:
                    df = pd.read_csv(file, nrows=5)

                print(f"\n--- {filename} ---")
                print("Columns:", list(df.columns))
                print(df.head())


if __name__ == "__main__":
    inspect_gtfs()
