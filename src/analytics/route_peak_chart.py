from pathlib import Path

import duckdb
import plotly.express as px

PROJECT_ROOT = Path(__file__).resolve().parents[2]
GOLD_FILE = PROJECT_ROOT / "data" / "gold" / "route_daily_frequency.parquet"
OUTPUT_FILE = PROJECT_ROOT / "reports" / "route_peak_hours.html"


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
                    THEN service_date END) AS weekday_count,

                COUNT(DISTINCT CASE
                    WHEN EXTRACT(ISODOW FROM service_date) IN (6, 7)
                    THEN service_date END) AS weekend_count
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
                    THEN scheduled_departure_count ELSE 0
                END) AS weekday_departures,

                SUM(CASE
                    WHEN EXTRACT(ISODOW FROM service_date) IN (6, 7)
                    THEN scheduled_departure_count ELSE 0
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
                rh.*,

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
            SELECT *,
                ROW_NUMBER() OVER (
                    PARTITION BY route_id
                    ORDER BY avg_weekday_departures DESC, service_hour
                ) AS peak_rank
            FROM route_hour_averages
        ),

        weekend_peaks AS (
            SELECT *,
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
            wp.avg_weekday_departures,

            we.service_hour AS weekend_peak_hour,
            we.avg_weekend_departures

        FROM route_activity r

        JOIN weekday_peaks wp
            ON r.route_id = wp.route_id AND wp.peak_rank = 1

        JOIN weekend_peaks we
            ON r.route_id = we.route_id AND we.peak_rank = 1

        WHERE r.active_days >= 30

        ORDER BY wp.avg_weekday_departures DESC
        LIMIT 30
    """

    df = connection.execute(query, [str(GOLD_FILE)]).df()
    connection.close()

    df["route_label"] = df["route_short_name"] + " - " + df["route_long_name"]

    chart_data = df.melt(
        id_vars=[
            "route_id",
            "route_label",
            "active_days",
            "weekday_peak_hour",
            "weekend_peak_hour",
        ],
        value_vars=[
            "avg_weekday_departures",
            "avg_weekend_departures",
        ],
        var_name="day_type",
        value_name="average_peak_departures",
    )

    chart_data["day_type"] = chart_data["day_type"].map(
        {
            "avg_weekday_departures": "Weekday",
            "avg_weekend_departures": "Weekend",
        }
    )

    chart_data["peak_hour"] = chart_data.apply(
        lambda row: (
            row["weekday_peak_hour"]
            if row["day_type"] == "Weekday"
            else row["weekend_peak_hour"]
        ),
        axis=1,
    )

    chart_data["peak_time"] = chart_data["peak_hour"].apply(
        lambda hour: f"{hour:02d}:00" if hour < 24 else f"+{hour - 24:02d}:00"
    )

    fig = px.bar(
        chart_data,
        x="average_peak_departures",
        y="route_label",
        color="day_type",
        orientation="h",
        barmode="group",
        category_orders={
            "route_label": df["route_label"].tolist()[::-1],
            "day_type": ["Weekday", "Weekend"],
        },
        hover_data={
            "route_id": True,
            "peak_time": True,
            "active_days": True,
            "average_peak_departures": ":.2f",
        },
        labels={
            "average_peak_departures": "Average departures during peak hour",
            "route_label": "Route",
            "day_type": "Day type",
        },
        title="Route-Level Peak-Hour Frequency: Weekday vs Weekend",
        template="plotly_white",
        height=950,
    )

    fig.update_layout(
        xaxis_title="Average scheduled departures per calendar day",
        yaxis_title="",
        legend_title="Day type",
    )

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    fig.write_html(OUTPUT_FILE, include_plotlyjs=True)

    print("CLOUDPULSE - ROUTE PEAK-HOUR VISUALISATION")
    print("=" * 60)
    print(f"Routes visualised: {len(df)}")
    print(f"Output: {OUTPUT_FILE}")
    print("\nChart generated successfully!")


if __name__ == "__main__":
    main()
