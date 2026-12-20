from pathlib import Path

import duckdb

PROJECT_ROOT = Path(__file__).resolve().parents[2]
GOLD_FILE = PROJECT_ROOT / "data" / "gold" / "route_daily_frequency.parquet"


def main():
    connection = duckdb.connect()

    query = """
        WITH route_day AS (
            SELECT
                route_id,
                route_short_name,
                route_long_name,
                service_date,
                SUM(scheduled_departure_count) AS daily_departures
            FROM read_parquet(?)
            GROUP BY
                route_id,
                route_short_name,
                route_long_name,
                service_date
        ),

        dates AS (
            SELECT CAST(day AS DATE) AS service_date
            FROM generate_series(
                (SELECT MIN(service_date) FROM route_day),
                (SELECT MAX(service_date) FROM route_day),
                INTERVAL 1 DAY
            ) AS calendar(day)
        ),

        date_types AS (
            SELECT
                service_date,
                EXTRACT(ISODOW FROM service_date) AS day_number
            FROM dates
        ),

        route_list AS (
            SELECT DISTINCT
                route_id,
                route_short_name,
                route_long_name
            FROM route_day
        ),

        complete_daily_data AS (
            SELECT
                r.route_id,
                r.route_short_name,
                r.route_long_name,
                d.service_date,
                d.day_number,
                COALESCE(rd.daily_departures, 0) AS daily_departures
            FROM route_list r
            CROSS JOIN date_types d
            LEFT JOIN route_day rd
                ON r.route_id = rd.route_id
                AND d.service_date = rd.service_date
        ),

        route_metrics AS (
            SELECT
                route_id,
                route_short_name,
                route_long_name,

                SUM(
                    CASE WHEN day_number BETWEEN 1 AND 5
                    THEN daily_departures ELSE 0 END
                ) AS weekday_departures,

                SUM(
                    CASE WHEN day_number IN (6, 7)
                    THEN daily_departures ELSE 0 END
                ) AS weekend_departures,

                AVG(
                    CASE WHEN day_number BETWEEN 1 AND 5
                    THEN daily_departures END
                ) AS avg_weekday_departures,

                AVG(
                    CASE WHEN day_number IN (6, 7)
                    THEN daily_departures END
                ) AS avg_weekend_departures,

                COUNT(*) FILTER (
                    WHERE day_number BETWEEN 1 AND 5
                    AND daily_departures > 0
                ) AS active_weekdays,

                COUNT(*) FILTER (
                    WHERE day_number IN (6, 7)
                    AND daily_departures > 0
                ) AS active_weekend_days,

                COUNT(*) FILTER (
                    WHERE daily_departures > 0
                ) AS total_active_days

            FROM complete_daily_data
            GROUP BY
                route_id,
                route_short_name,
                route_long_name
        )

        SELECT *
        FROM route_metrics
        WHERE total_active_days >= 30
        ORDER BY avg_weekday_departures DESC
        LIMIT 20
    """

    results = connection.execute(query, [str(GOLD_FILE)]).df()

    print("CLOUDPULSE - WEEKDAY VS WEEKEND ANALYSIS")
    print("=" * 70)

    print("\nTop 20 routes by average weekday scheduled departures:\n")

    print(results.to_string(index=False))

    print("\nAnalysis completed successfully!")

    connection.close()


if __name__ == "__main__":
    main()
