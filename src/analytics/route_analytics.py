from pathlib import Path

import duckdb

GOLD_DIR = Path("data/gold")


def analyse_route_frequency() -> None:
    daily_frequency = (GOLD_DIR / "route_daily_frequency.parquet").as_posix()

    route_summary = (GOLD_DIR / "route_summary.parquet").as_posix()

    connection = duckdb.connect(database=":memory:")

    try:
        query = f"""
        WITH route_day AS (
            SELECT
                route_id,
                route_short_name,
                route_long_name,
                service_date,
                SUM(scheduled_departure_count)
                    AS daily_departures
            FROM read_parquet('{daily_frequency}')
            GROUP BY
                route_id,
                route_short_name,
                route_long_name,
                service_date
        ),

        route_metrics AS (
            SELECT
                route_id,
                route_short_name,
                route_long_name,
                COUNT(DISTINCT service_date)
                    AS active_operating_days,
                SUM(daily_departures)
                    AS total_scheduled_departures,
                ROUND(AVG(daily_departures), 2)
                    AS avg_departures_per_active_day,
                MAX(daily_departures)
                    AS highest_daily_departures,
                MIN(daily_departures)
                    AS lowest_daily_departures
            FROM route_day
            GROUP BY
                route_id,
                route_short_name,
                route_long_name
            HAVING COUNT(DISTINCT service_date) >= 30)

        SELECT
            m.route_id,
            m.route_short_name,
            m.route_long_name,
            r.route_type,
            m.active_operating_days,
            m.total_scheduled_departures,
            m.avg_departures_per_active_day,
            m.highest_daily_departures,
            m.lowest_daily_departures
        FROM route_metrics m
        LEFT JOIN read_parquet('{route_summary}') r
            ON m.route_id = r.route_id
        ORDER BY
            m.avg_departures_per_active_day DESC,
            m.total_scheduled_departures DESC
        LIMIT 20
        """

        results = connection.execute(query).fetchdf()

        print("CLOUDPULSE - TOP 20 ROUTES BY DAILY FREQUENCY")
        print("=" * 90)

        print(results.to_string(index=False, justify="left"))

        print("\nANALYSIS SUMMARY")
        print("=" * 90)
        print(f"Routes analysed: {len(results)}")
        print("Ranking: Average scheduled departures per active operating day")

    finally:
        connection.close()


if __name__ == "__main__":
    analyse_route_frequency()
