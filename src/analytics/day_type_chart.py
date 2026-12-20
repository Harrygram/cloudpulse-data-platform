from pathlib import Path

import duckdb
import plotly.express as px

PROJECT_ROOT = Path(__file__).resolve().parents[2]
GOLD_FILE = PROJECT_ROOT / "data" / "gold" / "route_daily_frequency.parquet"
OUTPUT_FILE = PROJECT_ROOT / "reports" / "weekday_weekend_frequency.html"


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

        route_metrics AS (
            SELECT
                route_id,
                route_short_name,
                route_long_name,

                AVG(CASE
                    WHEN EXTRACT(ISODOW FROM service_date) BETWEEN 1 AND 5
                    THEN daily_departures
                END) AS avg_weekday_departures,

                AVG(CASE
                    WHEN EXTRACT(ISODOW FROM service_date) IN (6, 7)
                    THEN daily_departures
                END) AS avg_weekend_departures,

                COUNT(DISTINCT service_date) AS active_days

            FROM route_day
            GROUP BY route_id, route_short_name, route_long_name
        )

        SELECT *
        FROM route_metrics
        WHERE active_days >= 30
        ORDER BY avg_weekday_departures DESC
        LIMIT 20
    """

    df = connection.execute(query, [str(GOLD_FILE)]).df()
    connection.close()

    df["route_label"] = df["route_short_name"] + " - " + df["route_long_name"]

    chart_data = df.melt(
        id_vars=["route_id", "route_label", "active_days"],
        value_vars=[
            "avg_weekday_departures",
            "avg_weekend_departures",
        ],
        var_name="day_type",
        value_name="average_departures",
    )

    chart_data["day_type"] = chart_data["day_type"].map(
        {
            "avg_weekday_departures": "Weekday",
            "avg_weekend_departures": "Weekend",
        }
    )

    route_order = df["route_label"].tolist()

    fig = px.bar(
        chart_data,
        x="average_departures",
        y="route_label",
        color="day_type",
        orientation="h",
        barmode="group",
        category_orders={
            "route_label": route_order[::-1],
            "day_type": ["Weekday", "Weekend"],
        },
        hover_data={
            "route_id": True,
            "active_days": True,
            "average_departures": ":.2f",
        },
        labels={
            "average_departures": "Average scheduled departures per day",
            "route_label": "Route",
            "day_type": "Day type",
        },
        title="Weekday vs Weekend Scheduled Route Frequency",
        template="plotly_white",
        height=850,
    )

    fig.update_layout(
        xaxis_title="Average scheduled departures per calendar day",
        yaxis_title="",
        legend_title="Service day",
    )

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    fig.write_html(
        OUTPUT_FILE,
        include_plotlyjs=True,
    )

    print("CLOUDPULSE - WEEKDAY/WEEKEND VISUALISATION")
    print("=" * 55)
    print(f"Routes visualised: {len(df)}")
    print(f"Output: {OUTPUT_FILE}")
    print("\nChart generated successfully!")


if __name__ == "__main__":
    main()
