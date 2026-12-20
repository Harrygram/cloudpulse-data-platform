import duckdb

connection = duckdb.connect(database=":memory:")

print("CALENDAR SERVICE PATTERNS")
print("=" * 60)

patterns = connection.execute("""
    SELECT
        monday,
        tuesday,
        wednesday,
        thursday,
        friday,
        saturday,
        sunday,
        COUNT(*) AS service_count,
        MIN(start_date) AS earliest_date,
        MAX(end_date) AS latest_date
    FROM read_parquet('data/silver/calendar.parquet')
    GROUP BY ALL
    ORDER BY service_count DESC
""").fetchdf()

print(patterns.to_string(index=False))

print("\nCALENDAR DATE EXCEPTIONS")
print("=" * 60)

exceptions = connection.execute("""
    SELECT
        exception_type,
        COUNT(*) AS exception_count,
        MIN(date) AS earliest_date,
        MAX(date) AS latest_date
    FROM read_parquet('data/silver/calendar_dates.parquet')
    GROUP BY exception_type
    ORDER BY exception_type
""").fetchdf()

print(exceptions.to_string(index=False))

print("\nEXCEPTION SAMPLES")
print("=" * 60)

samples = connection.execute("""
    SELECT *
    FROM read_parquet('data/silver/calendar_dates.parquet')
    ORDER BY date
    LIMIT 10
""").fetchdf()

print(samples.to_string(index=False))

connection.close()
