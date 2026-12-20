from pathlib import Path

import duckdb

PROJECT_ROOT = Path(__file__).resolve().parents[2]
GOLD_FILE = PROJECT_ROOT / "data" / "gold" / "route_daily_frequency.parquet"


def main():
    connection = duckdb.connect()

    query = """
        WITH daily_data AS (
            SELECT *
            FROM read_parquet(?)
        ),

        dates AS (
            SELECT DISTINCT service_date
            FROM daily_data
        ),

        date_counts AS (
            SELECT
                COUNT(*) FILTER (
                    WHERE EXTRACT(ISODOW FROM service_date) BETWEEN 1 AND 5
                ) AS weekday_count,

                COUNT(*) FILTER (
                    WHERE EXTRACT(ISODOW FROM service_date) IN (6, 7)
                ) AS weekend_count
            FROM dates
        ),

        hourly_totals AS (
            SELECT
                service_hour,

                SUM(
                    CASE
                        WHEN EXTRACT(ISODOW FROM service_date)
                             BETWEEN 1 AND 5
                        THEN scheduled_departure_count
                        ELSE 0
                    END
                ) AS weekday_departures,

                SUM(
                    CASE
                        WHEN EXTRACT(ISODOW FROM service_date) IN (6, 7)
                        THEN scheduled_departure_count
                        ELSE 0
                    END
                ) AS weekend_departures

            FROM daily_data
            GROUP BY service_hour
        ),

        all_hours AS (
            SELECT hour_number AS service_hour
            FROM generate_series(0, 29) AS hours(hour_number)
        )

        SELECT
            h.service_hour,

            COALESCE(t.weekday_departures, 0) AS weekday_departures,
            COALESCE(t.weekend_departures, 0) AS weekend_departures,

            ROUND(
                COALESCE(t.weekday_departures, 0)::DOUBLE /
                NULLIF(d.weekday_count, 0),
                2
            ) AS avg_weekday_departures,

            ROUND(
                COALESCE(t.weekend_departures, 0)::DOUBLE /
                NULLIF(d.weekend_count, 0),
                2
            ) AS avg_weekend_departures

        FROM all_hours h
        CROSS JOIN date_counts d
        LEFT JOIN hourly_totals t
            ON h.service_hour = t.service_hour

        ORDER BY h.service_hour
    """

    results = connection.execute(query, [str(GOLD_FILE)]).df()

    print("CLOUDPULSE - CORRECTED HOURLY SERVICE ANALYSIS")
    print("=" * 90)

    print("\nHourly scheduled departures across the network:\n")
    print(results.to_string(index=False))

    print("\nTOP 5 WEEKDAY SERVICE HOURS")

    print(
        results.nlargest(5, "avg_weekday_departures")[
            ["service_hour", "avg_weekday_departures"]
        ].to_string(index=False)
    )

    print("\nTOP 5 WEEKEND SERVICE HOURS")

    print(
        results.nlargest(5, "avg_weekend_departures")[
            ["service_hour", "avg_weekend_departures"]
        ].to_string(index=False)
    )

    print("\nAnalysis completed successfully!")

    connection.close()


if __name__ == "__main__":
    main()
