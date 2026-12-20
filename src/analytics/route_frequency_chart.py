from pathlib import Path

import duckdb
import plotly.express as px

GOLD_DIR = Path("data/gold")
OUTPUT_DIR = Path("reports")


def create_route_frequency_chart() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    daily_frequency = (GOLD_DIR / "route_daily_frequency.parquet").as_posix()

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
        )

        SELECT
            route_id,
            route_short_name,
            route_long_name,
            COUNT(DISTINCT service_date)
                AS active_operating_days,
            ROUND(AVG(daily_departures), 2)
                AS avg_daily_departures,
            SUM(daily_departures)
                AS total_scheduled_departures
        FROM route_day
        GROUP BY
            route_id,
            route_short_name,
            route_long_name
        HAVING COUNT(DISTINCT service_date) >= 30
        ORDER BY avg_daily_departures DESC
        LIMIT 20
        """

        results = connection.execute(query).fetchdf()

    finally:
        connection.close()

    results["route_label"] = (
        results["route_short_name"].fillna("")
        + " — "
        + results["route_long_name"].fillna("")
    )

    results = results.sort_values("avg_daily_departures", ascending=True)

    figure = px.bar(
        results,
        x="avg_daily_departures",
        y="route_label",
        orientation="h",
        title="Top 20 Routes by Average Daily Scheduled Departures",
        labels={
            "avg_daily_departures": "Average scheduled departures per day",
            "route_label": "Route",
            "active_operating_days": "Active operating days",
        },
        hover_data={
            "route_id": True,
            "active_operating_days": True,
            "total_scheduled_departures": True,
            "avg_daily_departures": ":.2f",
            "route_label": False,
        },
    )

    figure.update_layout(
        template="plotly_white",
        xaxis_title="Average scheduled departures per active day",
        yaxis_title="",
        height=750,
    )

    output_file = OUTPUT_DIR / "route_frequency.html"

    figure.write_html(
        output_file,
        include_plotlyjs=True,
    )

    print("CLOUDPULSE - ROUTE FREQUENCY VISUALISATION")
    print("=" * 60)
    print(f"Routes visualised: {len(results)}")
    print(f"Output: {output_file}")
    print("\nChart generated successfully!")


if __name__ == "__main__":
    create_route_frequency_chart()
