import duckdb

connection = duckdb.connect()

query = """
WITH daily_route AS (
    SELECT
        route_id,
        route_short_name,
        route_long_name,
        service_date,
        SUM(scheduled_departure_count) AS daily_departures
    FROM 'data/gold/route_daily_frequency.parquet'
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
    SELECT DISTINCT
        d.route_id,
        d.route_short_name,
        d.route_long_name
    FROM daily_route d
    JOIN route_activity a
        ON d.route_id = a.route_id
    WHERE a.active_days >= 30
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

route_calendar AS (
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

        COALESCE(dr.daily_departures, 0) AS daily_departures

    FROM eligible_routes r
    CROSS JOIN date_spine d

    LEFT JOIN daily_route dr
        ON r.route_id = dr.route_id
        AND d.service_date = dr.service_date
),

consistency_metrics AS (
    SELECT
        route_id,
        route_short_name,
        route_long_name,
        day_type,

        COUNT(*) AS total_calendar_days,
        COUNT(*) FILTER (
            WHERE daily_departures > 0
        ) AS active_days,

        SUM(daily_departures) AS total_departures,

        ROUND(AVG(daily_departures), 2) AS avg_daily_departures,

        ROUND(STDDEV_POP(daily_departures), 2)
            AS stddev_daily_departures,

        MIN(daily_departures) AS min_daily_departures,
        MAX(daily_departures) AS max_daily_departures,

        ROUND(
            STDDEV_POP(daily_departures)
            / NULLIF(AVG(daily_departures), 0) * 100,
            2
        ) AS coefficient_of_variation

    FROM route_calendar

    GROUP BY
        route_id,
        route_short_name,
        route_long_name,
        day_type
    HAVING COUNT(*) FILTER (
        WHERE daily_departures > 0
    ) >= CEIL(COUNT(*) * 0.8),

ranked_metrics AS (
    SELECT
        *,
        ROW_NUMBER() OVER (
            PARTITION BY day_type
            ORDER BY coefficient_of_variation DESC NULLS LAST
        ) AS variability_rank,

        ROW_NUMBER() OVER (
            PARTITION BY day_type
            ORDER BY coefficient_of_variation ASC NULLS LAST
        ) AS consistency_rank

    FROM consistency_metrics
)

SELECT *
FROM ranked_metrics
ORDER BY day_type, variability_rank;
"""

df = connection.execute(query).df()
df.to_parquet("data/gold/route_consistency.parquet", index=False)

print("\nSaved: data/gold/route_consistency.parquet")

print("\nROUTE SERVICE CONSISTENCY ANALYSIS")
print("=" * 90)

print("\nDATE COVERAGE")
print("=" * 90)

print(df.groupby("day_type")["total_calendar_days"].first().to_string())

print("\nMOST VARIABLE WEEKDAY ROUTES - TOP 20")
print("=" * 90)

print(
    df[(df["day_type"] == "Weekday") & (df["variability_rank"] <= 20)][
        [
            "route_short_name",
            "active_days",
            "avg_daily_departures",
            "stddev_daily_departures",
            "min_daily_departures",
            "max_daily_departures",
            "coefficient_of_variation",
        ]
    ].to_string(index=False)
)

print("\nMOST VARIABLE WEEKEND ROUTES - TOP 20")
print("=" * 90)

print(
    df[(df["day_type"] == "Weekend") & (df["variability_rank"] <= 20)][
        [
            "route_short_name",
            "active_days",
            "avg_daily_departures",
            "stddev_daily_departures",
            "min_daily_departures",
            "max_daily_departures",
            "coefficient_of_variation",
        ]
    ].to_string(index=False)
)

print("\nMOST CONSISTENT WEEKDAY ROUTES - TOP 20")
print("=" * 90)

print(
    df[(df["day_type"] == "Weekday") & (df["consistency_rank"] <= 20)][
        [
            "route_short_name",
            "active_days",
            "avg_daily_departures",
            "coefficient_of_variation",
        ]
    ].to_string(index=False)
)

print("\nMOST CONSISTENT WEEKEND ROUTES - TOP 20")
print("=" * 90)

print(
    df[(df["day_type"] == "Weekend") & (df["consistency_rank"] <= 20)][
        [
            "route_short_name",
            "active_days",
            "avg_daily_departures",
            "coefficient_of_variation",
        ]
    ].to_string(index=False)
)

connection.close()
