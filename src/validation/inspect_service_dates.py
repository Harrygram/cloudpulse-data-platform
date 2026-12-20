import duckdb

connection = duckdb.connect(database=":memory:")

try:
    query = """
        WITH base_dates AS (
            SELECT
                c.service_id,
                CAST(d.service_date AS DATE) AS service_date
            FROM read_parquet('data/silver/calendar.parquet') c
            CROSS JOIN generate_series(
                c.start_date,
                c.end_date,
                INTERVAL 1 DAY
            ) AS d(service_date)
            WHERE CASE EXTRACT(
                ISODOW FROM CAST(d.service_date AS DATE)
            )
                WHEN 1 THEN c.monday
                WHEN 2 THEN c.tuesday
                WHEN 3 THEN c.wednesday
                WHEN 4 THEN c.thursday
                WHEN 5 THEN c.friday
                WHEN 6 THEN c.saturday
                WHEN 7 THEN c.sunday
            END
        ),

        added_dates AS (
            SELECT
                service_id,
                date AS service_date
            FROM read_parquet(
                'data/silver/calendar_dates.parquet'
            )
            WHERE exception_type = 1
        ),

        candidate_dates AS (
            SELECT * FROM base_dates
            UNION ALL
            SELECT * FROM added_dates
        ),

        active_dates AS (
            SELECT DISTINCT
                c.service_id,
                c.service_date
            FROM candidate_dates c
            WHERE NOT EXISTS (
                SELECT 1
                FROM read_parquet(
                    'data/silver/calendar_dates.parquet'
                ) e
                WHERE e.service_id = c.service_id
                  AND e.date = c.service_date
                  AND e.exception_type = 2
            )
        )

        SELECT * FROM active_dates
    """

    print("CLOUDPULSE - SERVICE DATE VALIDATION")
    print("=" * 60)

    summary = connection.execute(f"""
        WITH active_dates AS ({query})
        SELECT
            COUNT(*) AS active_service_dates,
            COUNT(DISTINCT service_id) AS unique_services,
            COUNT(DISTINCT service_date) AS operating_dates,
            MIN(service_date) AS earliest_date,
            MAX(service_date) AS latest_date
        FROM active_dates
    """).fetchdf()

    print("\nACTIVE SERVICE DATE SUMMARY")
    print(summary.to_string(index=False))

    print("\nFIRST 10 ACTIVE SERVICE DATES")
    print("=" * 60)

    samples = connection.execute(f"""
        WITH active_dates AS ({query})
        SELECT *
        FROM active_dates
        ORDER BY service_date, service_id
        LIMIT 10
    """).fetchdf()

    print(samples.to_string(index=False))

    print("\nEXCEPTION CHECK")
    print("=" * 60)

    exception_check = connection.execute(f"""
        WITH active_dates AS ({query})
        SELECT COUNT(*) AS cancelled_dates_still_active
        FROM active_dates a
        JOIN read_parquet(
            'data/silver/calendar_dates.parquet'
        ) e
        ON a.service_id = e.service_id
        AND a.service_date = e.date
        WHERE e.exception_type = 2
    """).fetchone()

    print("Cancelled dates still active:", exception_check[0])

finally:
    connection.close()
