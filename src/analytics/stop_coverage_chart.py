import duckdb
import plotly.express as px

connection = duckdb.connect()

df = connection.execute("""
    SELECT
        stop_id,
        stop_name,
        scheduled_stop_visit_count,
        distinct_route_count,
        distinct_trip_count
    FROM 'data/gold/stop_summary.parquet'
    WHERE location_type = 0
""").df()

connection.close()

# 1. Top 20 stops by scheduled visits
busiest = df.nlargest(20, "scheduled_stop_visit_count").sort_values(
    "scheduled_stop_visit_count"
)

fig = px.bar(
    busiest,
    x="scheduled_stop_visit_count",
    y="stop_name",
    orientation="h",
    title="Top 20 Stops by Scheduled Service Visits",
    labels={
        "scheduled_stop_visit_count": "Scheduled stop-time records",
        "stop_name": "Stop",
    },
    hover_data=["stop_id", "distinct_route_count", "distinct_trip_count"],
)

fig.update_layout(yaxis_title="", height=750)
fig.write_html("reports/stop_scheduled_visits.html", include_plotlyjs=True)

# 2. Top 20 stops by route coverage
coverage = df.nlargest(20, "distinct_route_count").sort_values("distinct_route_count")

fig = px.bar(
    coverage,
    x="distinct_route_count",
    y="stop_name",
    orientation="h",
    title="Top 20 Stops by Distinct Route Coverage",
    labels={"distinct_route_count": "Number of distinct routes", "stop_name": "Stop"},
    hover_data=["stop_id", "scheduled_stop_visit_count"],
)

fig.update_layout(yaxis_title="", height=750)
fig.write_html("reports/stop_route_coverage.html", include_plotlyjs=True)

# 3. Distribution of stops by number of routes
fig = px.histogram(
    df,
    x="distinct_route_count",
    nbins=30,
    title="Distribution of Stops by Number of Routes",
    labels={
        "distinct_route_count": "Number of distinct routes",
        "count": "Number of stops",
    },
)

fig.update_layout(
    xaxis_title="Distinct routes serving a stop", yaxis_title="Number of stops"
)

fig.write_html("reports/stop_route_distribution.html", include_plotlyjs=True)

print("STOP COVERAGE CHARTS GENERATED")
print("1. reports/stop_scheduled_visits.html")
print("2. reports/stop_route_coverage.html")
print("3. reports/stop_route_distribution.html")
