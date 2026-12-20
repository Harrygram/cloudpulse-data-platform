from pathlib import Path
from zipfile import ZipFile

import pandas as pd
import pyarrow as pa
import pyarrow.parquet as pq

SOURCE_FILE = Path("data/raw/SEQ_SCH_GTFS.zip")
OUTPUT_DIR = Path("data/bronze")
CHUNK_SIZE = 250_000


def convert_to_parquet(
    archive: ZipFile,
    filename: str,
) -> int:
    table_name = Path(filename).stem
    output_file = OUTPUT_DIR / f"{table_name}.parquet"

    total_rows = 0
    writer = None

    try:
        with archive.open(filename) as source:
            chunks = pd.read_csv(
                source,
                dtype="string",
                chunksize=CHUNK_SIZE,
            )

            for chunk in chunks:
                table = pa.Table.from_pandas(
                    chunk,
                    preserve_index=False,
                )

                if writer is None:
                    writer = pq.ParquetWriter(
                        output_file,
                        table.schema,
                        compression="snappy",
                    )

                writer.write_table(table)
                total_rows += len(chunk)

    finally:
        if writer is not None:
            writer.close()

    return total_rows


def run_bronze_ingestion() -> None:
    if not SOURCE_FILE.exists():
        raise FileNotFoundError(f"Source dataset not found: {SOURCE_FILE}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    with ZipFile(SOURCE_FILE, "r") as archive:
        gtfs_files = [name for name in archive.namelist() if name.endswith(".txt")]

        print("CLOUDPULSE - BRONZE INGESTION")
        print("=" * 50)

        for filename in gtfs_files:
            rows = convert_to_parquet(archive, filename)

            print(f"{filename:<25} {rows:>12,} rows")

        print("=" * 50)
        print("BRONZE INGESTION COMPLETE")


if __name__ == "__main__":
    run_bronze_ingestion()
