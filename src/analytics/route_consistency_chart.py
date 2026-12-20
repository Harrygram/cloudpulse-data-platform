import duckdb
import plotly.express as px

df = duckdb.sql("""
    SELECT *
    FROM 'data/gold/route_consistency.parquet'
""").df()

# 1. Most variable routes: weekday vs weekend
variable = (
    df.sort_values("coefficient_of_variation", ascending=False)
    .groupby("day_type")
    .head(15)
)

fig = px.bar(
    variable,
    x="coefficient_of_variation",
    y="route_short_name",
    color="day_type",
    orientation="h",
    barmode="group",
    facet_col="day_type",
    title="Most Variable Routes: Weekday vs Weekend",
    labels={
        "coefficient_of_variation": "Coefficient of variation (%)",
        "route_short_name": "Route",
        "day_type": "Day type",
    },
    hover_data=[
        "avg_daily_departures",
        "stddev_daily_departures",
        "min_daily_departures",
        "max_daily_departures",
        "active_days",
    ],
)

fig.update_layout(height=850)
fig.write_html("reports/route_service_variability.html", include_plotlyjs=True)

# 2. Most consistent routes
consistent = (
    df.sort_values("coefficient_of_variation", ascending=True)
    .groupby("day_type")
    .head(15)
)

fig = px.bar(
    consistent,
    x="coefficient_of_variation",
    y="route_short_name",
    color="day_type",
    orientation="h",
    facet_col="day_type",
    title="Most Consistent Routes: Weekday vs Weekend",
    labels={
        "coefficient_of_variation": "Coefficient of variation (%)",
        "route_short_name": "Route",
        "day_type": "Day type",
    },
    hover_data=["avg_daily_departures", "active_days"],
)

fig.update_layout(height=850)
fig.write_html("reports/route_service_consistency.html", include_plotlyjs=True)

print("\nROUTE CONSISTENCY CHARTS GENERATED")
print("1. reports/route_service_variability.html")
print("2. reports/route_service_consistency.html")
