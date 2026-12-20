import duckdb

STOP_FILE = "data/gold/stop_summary.parquet"

connection = duckdb.connect()

# Analyse ordinary stops separately from stations.
query = f"""
CREATE OR REPLACE TEMP VIEW ordinary_stops AS
SELECT *
FROM '{STOP_FILE}'
WHERE location_type = 0;
"""

connection.execute(query)

# 1. Overall stop coverage statistics
print("\\nSTOP COVERAGE OVERVIEW")
print("=" * 70)

overview = connection.execute("""
SELECT
    COUNT(*) AS total_stops,
    SUM(scheduled_stop_visit_count) AS total_scheduled_stop_visits,
    ROUND(AVG(scheduled_stop_visit_count), 2) AS avg_scheduled_visits,
    ROUND(AVG(distinct_route_count), 2) AS avg_routes_per_stop,
    COUNT(*) FILTER (WHERE distinct_route_count = 1) AS single_route_stops,
    COUNT(*) FILTER (WHERE distinct_route_count > 1) AS multi_route_stops
FROM ordinary_stops;
""").df()

print(overview.to_string(index=False))

# 2. Top 20 stops by scheduled service
print("\\nTOP 20 STOPS BY SCHEDULED STOP VISITS")
print("=" * 70)

busiest = connection.execute("""
SELECT
    stop_id,
    stop_name,
    scheduled_stop_visit_count,
    distinct_route_count,
    distinct_trip_count
FROM ordinary_stops
ORDER BY scheduled_stop_visit_count DESC
LIMIT 20;
""").df()

print(busiest.to_string(index=False))

# 3. Top 20 stops by route coverage
print("\\nTOP 20 STOPS BY DISTINCT ROUTE COVERAGE")
print("=" * 70)

route_coverage = connection.execute("""
SELECT
    stop_id,
    stop_name,
    distinct_route_count,
    scheduled_stop_visit_count,
    distinct_trip_count
FROM ordinary_stops
ORDER BY distinct_route_count DESC,
         scheduled_stop_visit_count DESC
LIMIT 20;
""").df()

print(route_coverage.to_string(index=False))

# 4. Stops served by only one route
print("\\nLOW-COVERAGE STOPS: ONE ROUTE ONLY")
print("=" * 70)

low_coverage = connection.execute("""
SELECT
    stop_id,
    stop_name,
    distinct_route_count,
    scheduled_stop_visit_count
FROM ordinary_stops
WHERE distinct_route_count = 1
ORDER BY scheduled_stop_visit_count ASC
LIMIT 20;
""").df()

print(low_coverage.to_string(index=False))

connection.close()
