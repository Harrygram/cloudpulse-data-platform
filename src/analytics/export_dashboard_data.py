
from pathlib import Path
import json

import duckdb


# --------------------------------------------------
# PROJECT CONFIGURATION
# --------------------------------------------------

PROJECT_ROOT = Path(__file__).resolve().parents[2]

GOLD_DIR = PROJECT_ROOT / "data" / "gold"
OUTPUT_DIR = PROJECT_ROOT / "frontend" / "public" / "data"

DAILY_FREQUENCY_FILE = GOLD_DIR / "route_daily_frequency.parquet"
ROUTE_SUMMARY_FILE = GOLD_DIR / "route_summary.parquet"
STOP_SUMMARY_FILE = GOLD_DIR / "stop_summary.parquet"
ROUTE_CONSISTENCY_FILE = GOLD_DIR / "route_consistency.parquet"


# --------------------------------------------------
# SHARED HELPERS
# --------------------------------------------------

def connect_database():
    """Create a DuckDB connection for dashboard exports."""
    return duckdb.connect(database=":memory:")


def export_json(filename: str, data: dict) -> None:
    """Write a JSON dataset to the frontend public directory."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    output_file = OUTPUT_DIR / filename

    with output_file.open("w", encoding="utf-8") as file:
        json.dump(data, file, indent=2, ensure_ascii=False)

    print(f"Exported: {output_file.relative_to(PROJECT_ROOT)}")


def query_dataframe(connection, query: str, parameters=None):
    """Execute a DuckDB query and return its results."""
    if parameters is None:
        return connection.execute(query).df()

    return connection.execute(query, parameters).df()


def dataframe_to_records(dataframe):
    """Convert a pandas DataFrame into JSON-compatible records."""
    return json.loads(dataframe.to_json(orient="records", date_format="iso"))


def export_overview(connection):
    """Export dashboard KPIs and dataset coverage metadata."""

    query = """
        WITH frequency_stats AS (
            SELECT
                SUM(scheduled_departure_count) AS total_departures,
                COUNT(DISTINCT route_id) AS total_routes,
                COUNT(DISTINCT service_date) AS operating_dates,
                MIN(service_date) AS coverage_start,
                MAX(service_date) AS coverage_end
            FROM read_parquet(?)
        ),

        route_stats AS (
            SELECT
                COUNT(*) AS total_route_records
            FROM read_parquet(?)
        ),

        stop_stats AS (
            SELECT
                COUNT(*) FILTER (
                    WHERE location_type = 0
                ) AS total_stops
            FROM read_parquet(?)
        )

        SELECT
            f.total_departures,
            f.total_routes,
            s.total_stops,
            f.operating_dates,
            f.coverage_start,
            f.coverage_end
        FROM frequency_stats f
        CROSS JOIN route_stats r
        CROSS JOIN stop_stats s
    """

    parameters = [
        str(DAILY_FREQUENCY_FILE),
        str(ROUTE_SUMMARY_FILE),
        str(STOP_SUMMARY_FILE),
    ]

    result = query_dataframe(connection, query, parameters)

    metrics = dataframe_to_records(result)[0]

    # Convert total departures to an integer
    metrics["total_departures"] = int(metrics["total_departures"])

    data = {
        "metrics": metrics,
        "metadata": {
            "dataset": "South East Queensland Scheduled Transport",
            "source": "TransLink GTFS Schedule Feed",
            "metric_scope": "Scheduled service, not actual passenger activity",
        },
    }

    export_json("overview.json", data)

    print("\nOVERVIEW KPI SUMMARY")
    print(result.to_string(index=False))
    
def export_hourly_service_patterns(connection):
    """Export average hourly scheduled departures by day type."""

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

            CASE
                WHEN h.service_hour < 24
                THEN LPAD(CAST(h.service_hour AS VARCHAR), 2, '0') || ':00'
                ELSE '+' || LPAD(
                    CAST(h.service_hour - 24 AS VARCHAR), 2, '0'
                ) || ':00'
            END AS service_hour_label,

            ROUND(
                COALESCE(t.weekday_departures, 0)
                / NULLIF(d.weekday_count, 0),
                2
            ) AS avg_weekday_departures,

            ROUND(
                COALESCE(t.weekend_departures, 0)
                / NULLIF(d.weekend_count, 0),
                2
            ) AS avg_weekend_departures

        FROM all_hours h
        CROSS JOIN date_counts d
        LEFT JOIN hourly_totals t
            ON h.service_hour = t.service_hour

        ORDER BY h.service_hour
    """

    result = query_dataframe(
        connection,
        query,
        [str(DAILY_FREQUENCY_FILE)],
    )

    data = {
        "metadata": {
            "title": "Hourly Service Patterns",
            "description": (
                "Average scheduled departures per day, "
                "comparing weekdays and weekends."
            ),
            "unit": "scheduled departures per day",
            "weekday_dates": 43,
            "weekend_dates": 18,
            "service_hour_note": (
                "Hours 24-29 represent extended GTFS service hours "
                "after service-day midnight."
            ),
        },
        "data": dataframe_to_records(result),
    }
    
    export_json("hourly_service_patterns.json", data)

    print("\nHOURLY SERVICE PATTERNS")
    print(f"Service hours exported: {len(result)}")
    print(result.head(5).to_string(index=False))
    

def export_route_frequency(connection):
    """Export the top 20 routes by average daily scheduled departures."""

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
        )

        SELECT
            route_id,
            route_short_name,
            route_long_name,
            COUNT(DISTINCT service_date) AS active_operating_days,
            ROUND(AVG(daily_departures), 2) AS avg_daily_departures,
            SUM(daily_departures) AS total_scheduled_departures
        FROM route_day
        GROUP BY
            route_id,
            route_short_name,
            route_long_name
        HAVING COUNT(DISTINCT service_date) >= 30
        ORDER BY avg_daily_departures DESC
        LIMIT 20
    """

    result = query_dataframe(
        connection,
        query,
        [str(DAILY_FREQUENCY_FILE)],
    )

    data = {
        "metadata": {
            "title": "Top 20 Routes by Frequency",
            "description": (
                "Routes ranked by average scheduled departures "
                "per active operating day."
            ),
            "unit": "scheduled departures per active day",
            "minimum_active_days": 30,
            "routes_displayed": len(result),
        },
        "data": dataframe_to_records(result),
    }

    export_json("route_frequency.json", data)

    print("\nROUTE FREQUENCY")
    print(f"Routes exported: {len(result)}")
    print(result.head(10).to_string(index=False))
    
    

def export_stop_coverage(connection):
    """Export stop coverage analytics for dashboard visualisations."""

    query = """
        SELECT
            stop_id,
            stop_name,
            scheduled_stop_visit_count,
            distinct_route_count,
            distinct_trip_count
        FROM read_parquet(?)
        WHERE location_type = 0
    """

    result = query_dataframe(
        connection,
        query,
        [str(STOP_SUMMARY_FILE)],
    )

    # 1. Top 20 stops by scheduled visits
    busiest = (
        result.nlargest(20, "scheduled_stop_visit_count")
        .sort_values("scheduled_stop_visit_count", ascending=False)
    )

    # 2. Top 20 stops by route coverage
    coverage = (
        result.nlargest(20, "distinct_route_count")
        .sort_values("distinct_route_count", ascending=False)
    )

    # 3. Distribution of stops by number of routes
    distribution = (
        result.groupby("distinct_route_count")
        .size()
        .reset_index(name="stop_count")
        .sort_values("distinct_route_count")
    )

    # 4. Number of distinct ordinary stops served by each route
    route_stop_query = """
        SELECT
            r.route_id,
            r.route_short_name,
            r.route_long_name,
            COUNT(DISTINCT st.stop_id) AS distinct_stop_count
        FROM read_parquet(?) r
        INNER JOIN read_parquet(?) t
            ON r.route_id = t.route_id
        INNER JOIN read_parquet(?) st
            ON t.trip_id = st.trip_id
        INNER JOIN read_parquet(?) s
            ON st.stop_id = s.stop_id
        WHERE s.location_type = 0
        GROUP BY
            r.route_id,
            r.route_short_name,
            r.route_long_name
        HAVING COUNT(DISTINCT st.stop_id) > 0
        ORDER BY distinct_stop_count DESC
        LIMIT 30
    """

    route_stop_coverage = query_dataframe(
        connection,
        route_stop_query,
        [
            str(PROJECT_ROOT / "data" / "silver" / "routes.parquet"),
            str(PROJECT_ROOT / "data" / "silver" / "trips.parquet"),
            str(PROJECT_ROOT / "data" / "silver" / "stop_times.parquet"),
            str(PROJECT_ROOT / "data" / "silver" / "stops.parquet"),
        ],
    )

    data = {
        "metadata": {
            "title": "Stop Coverage Analytics",
            "description": (
                "Scheduled service coverage across ordinary "
                "public transport stops."
            ),
            "total_ordinary_stops": len(result),
            "charts": [
                "top_scheduled_visits",
                "top_route_coverage",
                "route_distribution",
                "route_stop_coverage",
            ],
        },
        "top_scheduled_visits": dataframe_to_records(busiest),
        "top_route_coverage": dataframe_to_records(coverage),
        "route_distribution": dataframe_to_records(distribution),
        "route_stop_coverage": dataframe_to_records(route_stop_coverage),
    }

    export_json("stop_coverage.json", data)

    print("\nSTOP COVERAGE ANALYTICS")
    print(f"Ordinary stops: {len(result)}")
    print(f"Top scheduled visits: {len(busiest)}")
    print(f"Top route coverage: {len(coverage)}")
    print(f"Distribution groups: {len(distribution)}")
    print(f"Routes in treemap: {len(route_stop_coverage)}")

    print("\nTOP 10 ROUTES BY DISTINCT STOPS SERVED")
    print(route_stop_coverage.head(10).to_string(index=False))

    print("\nTOP 5 STOPS BY SCHEDULED VISITS")
    print(busiest.head().to_string(index=False))

    print("\nTOP 5 STOPS BY ROUTE COVERAGE")
    print(coverage.head().to_string(index=False))



def export_route_peak_hours(connection):
    """Export weekday and weekend peak-hour analytics by route."""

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

    result = query_dataframe(
        connection,
        query,
        [str(DAILY_FREQUENCY_FILE)],
    )

    # Format GTFS service hours for display.
    result["weekday_peak_label"] = result["weekday_peak_hour"].apply(
        lambda hour: (
            f"{hour:02d}:00" if hour < 24 else f"+{hour - 24:02d}:00"
        )
    )

    result["weekend_peak_label"] = result["weekend_peak_hour"].apply(
        lambda hour: (
            f"{hour:02d}:00" if hour < 24 else f"+{hour - 24:02d}:00"
        )
    )

    data = {
        "metadata": {
            "title": "Route Peak-Hour Analysis",
            "description": (
                "Peak scheduled departure hours for individual routes, "
                "comparing weekdays and weekends."
            ),
            "unit": "average scheduled departures per calendar day",
            "weekday_dates": 43,
            "weekend_dates": 18,
            "minimum_active_days": 30,
            "routes_displayed": len(result),
            "service_hour_note": (
                "Hours 24-29 represent extended GTFS service hours "
                "after service-day midnight."
            ),
        },
        "data": dataframe_to_records(result),
    }

    export_json("route_peak_hours.json", data)

    print("\nROUTE PEAK-HOUR ANALYTICS")
    print(f"Routes exported: {len(result)}")
    print(result.head(10).to_string(index=False))
    

def export_stop_distribution(connection):
    """Export geographic coordinates for all ordinary stops."""

    query = """
        SELECT
            stop_id,
            stop_name,
            stop_lat,
            stop_lon
        FROM read_parquet(?)
        WHERE location_type = 0
            AND stop_lat IS NOT NULL
            AND stop_lon IS NOT NULL
        ORDER BY stop_name
    """

    result = query_dataframe(
        connection,
        query,
        [str(STOP_SUMMARY_FILE)],
    )

    data = {
        "metadata": {
            "title": "Geographic Stop Distribution",
            "description": (
                "Geographic locations of ordinary public "
                "transport stops across South East Queensland."
            ),
            "total_stops": len(result),
            "coordinate_system": "WGS84",
            "latitude_field": "stop_lat",
            "longitude_field": "stop_lon",
        },
        "stops": dataframe_to_records(result),
    }

    export_json("stop_distribution.json", data)

    print("\nGEOGRAPHIC STOP DISTRIBUTION")
    print(f"Stops exported: {len(result)}")
    print(
        "Latitude range: "
        f"{result['stop_lat'].min():.5f} to "
        f"{result['stop_lat'].max():.5f}"
    )
    print(
        "Longitude range: "
        f"{result['stop_lon'].min():.5f} to "
        f"{result['stop_lon'].max():.5f}"
    )
    


def export_day_comparison(connection):
    """Export weekday vs weekend route-frequency comparisons."""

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

        date_counts AS (
            SELECT
                COUNT(*) FILTER (
                    WHERE day_number BETWEEN 1 AND 5
                ) AS weekday_dates,

                COUNT(*) FILTER (
                    WHERE day_number IN (6, 7)
                ) AS weekend_dates
            FROM date_types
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

                SUM(CASE
                    WHEN day_number BETWEEN 1 AND 5
                    THEN daily_departures ELSE 0
                END) AS weekday_departures,

                SUM(CASE
                    WHEN day_number IN (6, 7)
                    THEN daily_departures ELSE 0
                END) AS weekend_departures,

                AVG(CASE
                    WHEN day_number BETWEEN 1 AND 5
                    THEN daily_departures
                END) AS avg_weekday_departures,

                AVG(CASE
                    WHEN day_number IN (6, 7)
                    THEN daily_departures
                END) AS avg_weekend_departures,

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

        SELECT
            m.*,
            dc.weekday_dates,
            dc.weekend_dates
        FROM route_metrics m
        CROSS JOIN date_counts dc
        WHERE m.total_active_days >= 30
        ORDER BY m.avg_weekday_departures DESC
        LIMIT 20
    """

    result = query_dataframe(
        connection,
        query,
        [str(DAILY_FREQUENCY_FILE)],
    )

    weekday_dates = int(result["weekday_dates"].iloc[0])
    weekend_dates = int(result["weekend_dates"].iloc[0])

    result = result.drop(columns=["weekday_dates", "weekend_dates"])

    data = {
        "metadata": {
            "title": "Weekday vs Weekend Comparison",
            "description": (
                "Average daily scheduled departures per route, "
                "including zero-departure calendar days."
            ),
            "unit": "scheduled departures per calendar day",
            "weekday_dates": weekday_dates,
            "weekend_dates": weekend_dates,
            "minimum_active_days": 30,
            "routes_displayed": len(result),
        },
        "data": dataframe_to_records(result),
    }

    export_json("day_comparison.json", data)

    print("\\nDAY COMPARISON")
    print(f"Weekday dates: {weekday_dates}")
    print(f"Weekend dates: {weekend_dates}")
    print(f"Routes exported: {len(result)}")
    print(result.head(5).to_string(index=False))



def export_route_consistency(connection):
    """Export route consistency rankings and full weekday distribution."""

    query = """
        SELECT *
        FROM read_parquet(?)
        ORDER BY day_type, variability_rank
    """

    result = query_dataframe(
        connection,
        query,
        [str(ROUTE_CONSISTENCY_FILE)],
    )

    def get_top_routes(day_type, ranking, limit=20):
        return result[
            (result["day_type"] == day_type)
            & (result[ranking] <= limit)
        ].sort_values(ranking)

    collections = {
        "weekday_most_variable": get_top_routes(
            "Weekday", "variability_rank"
        ),
        "weekday_most_consistent": get_top_routes(
            "Weekday", "consistency_rank"
        ),
        "weekend_most_variable": get_top_routes(
            "Weekend", "variability_rank"
        ),
        "weekend_most_consistent": get_top_routes(
            "Weekend", "consistency_rank"
        ),
        "weekday_all_routes": result[
            result["day_type"] == "Weekday"
        ].sort_values("coefficient_of_variation"),
    }

    data = {
        "metadata": {
            "title": "Route Schedule Consistency",
            "description": (
                "Variation in scheduled daily departure frequency "
                "across weekdays and weekends."
            ),
            "unit": "coefficient of variation (%)",
            "weekday_calendar_days": 43,
            "weekend_calendar_days": 18,
            "minimum_active_days": 30,
            "minimum_active_day_ratio": 0.8,
            "routes_by_day_type": {
                "weekday": 466,
                "weekend": 303,
            },
        },
        **{
            name: dataframe_to_records(frame)
            for name, frame in collections.items()
        },
    }

    export_json("route_consistency.json", data)

    print("\\nROUTE SCHEDULE CONSISTENCY")
    for name, frame in collections.items():
        print(f"{name}: {len(frame)} routes")

    print("\\nTOP 5 MOST VARIABLE WEEKDAY ROUTES")
    print(
        collections["weekday_most_variable"][
            [
                "route_short_name",
                "avg_daily_departures",
                "coefficient_of_variation",
            ]
        ].head().to_string(index=False)
    )



def export_route_variability_distribution(connection):
    """Export daily departure distributions for route box plots."""

    query = """
        WITH daily_route AS (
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

        route_activity AS (
            SELECT
                route_id,
                COUNT(DISTINCT service_date) AS active_days
            FROM daily_route
            GROUP BY route_id
        ),

        eligible_routes AS (
            SELECT
                d.route_id,
                d.route_short_name,
                d.route_long_name
            FROM daily_route d
            JOIN route_activity a
                ON d.route_id = a.route_id
            WHERE a.active_days >= 30
            GROUP BY
                d.route_id,
                d.route_short_name,
                d.route_long_name
        ),

        date_spine AS (
            SELECT
                CAST(date_value AS DATE) AS service_date
            FROM generate_series(
                (SELECT MIN(service_date) FROM daily_route),
                (SELECT MAX(service_date) FROM daily_route),
                INTERVAL '1 day'
            ) AS dates(date_value)
        ),

        daily_distributions AS (
            SELECT
                r.route_id,
                r.route_short_name,
                r.route_long_name,
                d.service_date,

                CASE
                    WHEN DAYOFWEEK(d.service_date) IN (0, 6)
                        THEN 'Weekend'
                    ELSE 'Weekday'
                END AS day_type,

                COALESCE(dr.daily_departures, 0)
                    AS daily_departures

            FROM eligible_routes r
            CROSS JOIN date_spine d

            LEFT JOIN daily_route dr
                ON r.route_id = dr.route_id
                AND d.service_date = dr.service_date
        ),

        route_variability AS (
            SELECT
                route_id,
                route_short_name,
                route_long_name,
                day_type,

                COUNT(*) AS calendar_days,

                COUNT(*) FILTER (
                    WHERE daily_departures > 0
                ) AS active_days,

                ROUND(
                    AVG(daily_departures), 2
                ) AS avg_daily_departures,

                ROUND(
                    STDDEV_POP(daily_departures), 2
                ) AS stddev_daily_departures,

                ROUND(
                    QUANTILE_CONT(daily_departures, 0.25), 2
                ) AS q1,

                ROUND(
                    QUANTILE_CONT(daily_departures, 0.50), 2
                ) AS median,

                ROUND(
                    QUANTILE_CONT(daily_departures, 0.75), 2
                ) AS q3,

                MIN(daily_departures) AS minimum,

                MAX(daily_departures) AS maximum,

                ROUND(
                    STDDEV_POP(daily_departures)
                    / NULLIF(AVG(daily_departures), 0) * 100,
                    2
                ) AS coefficient_of_variation

            FROM daily_distributions

            GROUP BY
                route_id,
                route_short_name,
                route_long_name,
                day_type

            HAVING COUNT(*) FILTER (
                WHERE daily_departures > 0
            ) >= CEIL(COUNT(*) * 0.8)
        ),

        ranked_routes AS (
            SELECT
                *,
                ROW_NUMBER() OVER (
                    PARTITION BY day_type
                    ORDER BY coefficient_of_variation DESC
                ) AS variability_rank
            FROM route_variability
        )

        SELECT *
        FROM ranked_routes
        WHERE variability_rank <= 10
        ORDER BY day_type, variability_rank
    """

    result = query_dataframe(
        connection,
        query,
        [str(DAILY_FREQUENCY_FILE)],
    )

    weekday = result[result["day_type"] == "Weekday"]
    weekend = result[result["day_type"] == "Weekend"]

    data = {
        "metadata": {
            "title": "Route Daily Departure Distribution",
            "description": (
                "Distribution of scheduled daily departures "
                "for the most variable routes."
            ),
            "unit": "scheduled departures per calendar day",
            "weekday_routes": len(weekday),
            "weekend_routes": len(weekend),
        },
        "weekday": dataframe_to_records(weekday),
        "weekend": dataframe_to_records(weekend),
    }

    export_json("route_variability_distribution.json", data)

    print("\nROUTE VARIABILITY DISTRIBUTION")
    print(f"Weekday routes: {len(weekday)}")
    print(f"Weekend routes: {len(weekend)}")
    print(weekday.head(5).to_string(index=False))

    

def export_dashboard_data() -> None:
    """Generate all dashboard JSON files from the Gold datasets."""

    print("CLOUDPULSE - DASHBOARD DATA EXPORTER")
    print("=" * 55)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    connection = connect_database()

    try:
        export_overview(connection)
        export_hourly_service_patterns(connection)
        export_route_frequency(connection)
        export_stop_coverage(connection)
        export_stop_distribution(connection)
        export_route_peak_hours(connection)
        export_day_comparison(connection)
        export_route_consistency(connection)
        export_route_variability_distribution(connection)

        print("\n" + "=" * 55)
        print("DASHBOARD DATA EXPORT COMPLETED SUCCESSFULLY")
        print(f"Output directory: {OUTPUT_DIR}")

    finally:
        connection.close()


if __name__ == "__main__":
    export_dashboard_data()
