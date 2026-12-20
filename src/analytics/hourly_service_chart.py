from pathlib import Path

import duckdb
import plotly.express as px

PROJECT_ROOT = Path(__file__).resolve().parents[2]
GOLD_FILE = PROJECT_ROOT / "data" / "gold" / "route_daily_frequency.parquet"
OUTPUT_FILE = PROJECT_ROOT / "reports" / "hourly_service_patterns.html"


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
                        WHEN EXTRACT(ISODOW FROM service_date) BETWEEN 1 AND 5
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

            COALESCE(t.weekday_departures, 0)
                / NULLIF(d.weekday_count, 0) AS avg_weekday_departures,

            COALESCE(t.weekend_departures, 0)
                / NULLIF(d.weekend_count, 0) AS avg_weekend_departures

        FROM all_hours h
        CROSS JOIN date_counts d
        LEFT JOIN hourly_totals t
            ON h.service_hour = t.service_hour

        ORDER BY h.service_hour
    """

    df = connection.execute(query, [str(GOLD_FILE)]).df()
    connection.close()

    df["service_hour_label"] = df["service_hour"].apply(
        lambda hour: f"{hour:02d}:00" if hour < 24 else f"+{hour - 24:02d}:00"
    )

    chart_data = df.melt(
        id_vars=["service_hour", "service_hour_label"],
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

    fig = px.line(
        chart_data,
        x="service_hour_label",
        y="average_departures",
        color="day_type",
        markers=True,
        hover_data=["service_hour"],
        title="Average Hourly Scheduled Departures: Weekday vs Weekend",
        labels={
            "service_hour_label": "GTFS service hour",
            "average_departures": "Average scheduled departures per day",
            "day_type": "Day type",
            "service_hour": "Hours after service-day midnight",
        },
        template="plotly_white",
    )

    fig.update_layout(
        height=600,
        xaxis_title="GTFS service hour",
        yaxis_title="Average scheduled departures",
        hovermode="x unified",
    )

    OUTPUT_FILE.parent.mkdir(parents=True, exist_ok=True)

    fig.write_html(
        OUTPUT_FILE,
        include_plotlyjs=True,
    )

    print("CLOUDPULSE - HOURLY SERVICE VISUALISATION")
    print("=" * 55)
    print(f"Service hours visualised: {len(df)}")
    print(f"Output: {OUTPUT_FILE}")
    print("\nChart generated successfully!")


if __name__ == "__main__":
    main()
