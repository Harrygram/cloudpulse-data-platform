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

        date_counts AS (
            SELECT
                COUNT(DISTINCT CASE
                    WHEN EXTRACT(ISODOW FROM service_date) BETWEEN 1 AND 5
                    THEN service_date
                END) AS weekday_count,

                COUNT(DISTINCT CASE
                    WHEN EXTRACT(ISODOW FROM service_date) IN (6, 7)
                    THEN service_date
                END) AS weekend_count
            FROM daily_data
        ),

        route_activity AS (
            SELECT
                route_id,
                route_short_name,
                route_long_name,
                COUNT(DISTINCT service_date) AS active_days
            FROM daily_data
            GROUP BY route_id, route_short_name, route_long_name
        ),

        route_hourly AS (
            SELECT
                route_id,
                route_short_name,
                route_long_name,
                service_hour,

                SUM(CASE
                    WHEN EXTRACT(ISODOW FROM service_date) BETWEEN 1 AND 5
                    THEN scheduled_departure_count
                    ELSE 0
                END) AS weekday_departures,

                SUM(CASE
                    WHEN EXTRACT(ISODOW FROM service_date) IN (6, 7)
                    THEN scheduled_departure_count
                    ELSE 0
                END) AS weekend_departures

            FROM daily_data
            GROUP BY
                route_id,
                route_short_name,
                route_long_name,
                service_hour
        ),

        route_hour_averages AS (
            SELECT
                rh.route_id,
                rh.route_short_name,
                rh.route_long_name,
                rh.service_hour,

                rh.weekday_departures::DOUBLE /
                    NULLIF(dc.weekday_count, 0)
                    AS avg_weekday_departures,

                rh.weekend_departures::DOUBLE /
                    NULLIF(dc.weekend_count, 0)
                    AS avg_weekend_departures

            FROM route_hourly rh
            CROSS JOIN date_counts dc
        ),

        weekday_peaks AS (
            SELECT
                *,
                ROW_NUMBER() OVER (
                    PARTITION BY route_id
                    ORDER BY avg_weekday_departures DESC, service_hour
                ) AS peak_rank
            FROM route_hour_averages
        ),

        weekend_peaks AS (
            SELECT
                *,
                ROW_NUMBER() OVER (
                    PARTITION BY route_id
                    ORDER BY avg_weekend_departures DESC, service_hour
                ) AS peak_rank
            FROM route_hour_averages
        )

        SELECT
            r.route_id,
            r.route_short_name,
            r.route_long_name,
            r.active_days,

            wp.service_hour AS weekday_peak_hour,
            ROUND(wp.avg_weekday_departures, 2)
                AS weekday_peak_departures,

            we.service_hour AS weekend_peak_hour,
            ROUND(we.avg_weekend_departures, 2)
                AS weekend_peak_departures

        FROM route_activity r

        JOIN weekday_peaks wp
            ON r.route_id = wp.route_id
            AND wp.peak_rank = 1

        JOIN weekend_peaks we
            ON r.route_id = we.route_id
            AND we.peak_rank = 1

        WHERE r.active_days >= 30

        ORDER BY weekday_peak_departures DESC
        LIMIT 30
    """

    results = connection.execute(query, [str(GOLD_FILE)]).df()

    results["weekday_peak_time"] = results["weekday_peak_hour"].apply(
        lambda hour: f"{hour:02d}:00" if hour < 24 else f"+{hour - 24:02d}:00"
    )

    results["weekend_peak_time"] = results["weekend_peak_hour"].apply(
        lambda hour: f"{hour:02d}:00" if hour < 24 else f"+{hour - 24:02d}:00"
    )

    print("CLOUDPULSE - ROUTE PEAK-HOUR ANALYSIS")
    print("=" * 100)

    print("\nTop 30 routes by weekday peak-hour frequency:\n")

    print(
        results[
            [
                "route_id",
                "route_short_name",
                "weekday_peak_time",
                "weekday_peak_departures",
                "weekend_peak_time",
                "weekend_peak_departures",
                "active_days",
            ]
        ].to_string(index=False)
    )

    print("\nAnalysis completed successfully!")

    connection.close()


if __name__ == "__main__":
    main()
