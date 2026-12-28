
# CloudPulse — Data Dictionary

## 1. Project Overview

CloudPulse is a public transport data engineering and analytics platform built using South East Queensland (SEQ) General Transit Feed Specification (GTFS) scheduled transit data.

The platform processes GTFS source files through a multi-layer data pipeline:

- **Raw:** Original GTFS source archive.
- **Bronze:** Ingested GTFS tables stored in Parquet format.
- **Silver:** Cleaned and standardised datasets.
- **Gold:** Aggregated datasets designed for analytics and dashboard reporting.

All departure and service metrics represent scheduled timetable information. They do not represent observed vehicle movements or passenger demand.

---

## 2. Source Data — GTFS Tables

The GTFS source contains the following datasets.

| Dataset | Description |
|---|---|
| agency | Public transport agency information. |
| calendar | Weekly service operating schedules and date ranges. |
| calendar_dates | Exceptions that add or remove service on specific dates. |
| feed_info | Metadata describing the GTFS feed. |
| routes | Public transport route definitions and classifications. |
| shapes | Geographic paths representing vehicle routes. |
| stop_times | Scheduled arrival and departure times at stops. |
| stops | Stop and station identifiers, names and geographic locations. |
| trips | Individual scheduled trip definitions associated with routes and services. |

### Key GTFS relationships

- `agency_id` identifies the transport agency.
- `route_id` identifies a route.
- `trip_id` identifies an individual trip.
- `service_id` links trips to operating calendars.
- `stop_id` identifies a stop or station.
- `shape_id` links trips to geographic route shapes.

---

## 3. Gold Layer — Analytical Datasets

The Gold layer contains five analytical Parquet datasets.

### 3.1 route_summary.parquet

**Purpose:** Provides a consolidated overview of scheduled public transport routes.

| Column | Data Type | Description |
|---|---|---|
| route_id | VARCHAR | Unique route identifier. |
| agency_id | VARCHAR | Agency operating the route. |
| route_short_name | VARCHAR | Public-facing route number or short name. |
| route_long_name | VARCHAR | Full route name or description. |
| route_type | INTEGER | GTFS transport mode classification. |
| scheduled_trip_count | BIGINT | Number of scheduled trip definitions associated with the route. |
| distinct_service_count | BIGINT | Number of distinct service identifiers associated with the route. |
| distinct_shape_count | BIGINT | Number of distinct geographic shapes associated with the route. |

### 3.2 stop_summary.parquet

**Purpose:** Provides stop-level information and scheduled service coverage metrics.

| Column | Data Type | Description |
|---|---|---|
| stop_id | VARCHAR | Unique stop or station identifier. |
| stop_name | VARCHAR | Public-facing stop or station name. |
| stop_lat | DOUBLE | Geographic latitude. |
| stop_lon | DOUBLE | Geographic longitude. |
| location_type | INTEGER | GTFS classification of the stop or station. |
| scheduled_stop_visit_count | BIGINT | Number of scheduled stop-time records associated with the stop. |
| distinct_route_count | BIGINT | Number of distinct routes serving the stop. |
| distinct_trip_count | BIGINT | Number of distinct trips serving the stop. |

### 3.3 route_hourly_frequency.parquet

**Purpose:** Summarises scheduled route activity by service hour.

| Column | Data Type | Description |
|---|---|---|
| route_id | VARCHAR | Unique route identifier. |
| route_short_name | VARCHAR | Route short name. |
| route_long_name | VARCHAR | Full route name. |
| service_hour | INTEGER | Hour associated with scheduled service. |
| scheduled_trip_definitions | BIGINT | Number of scheduled trip definitions represented in the hourly group. |
| represented_service_count | BIGINT | Number of represented service instances in the hourly group. |

### 3.4 route_daily_frequency.parquet

**Purpose:** Provides daily and hourly scheduled departure frequency by route.

| Column | Data Type | Description |
|---|---|---|
| route_id | VARCHAR | Unique route identifier. |
| route_short_name | VARCHAR | Route short name. |
| route_long_name | VARCHAR | Full route name. |
| service_date | DATE | Date on which the service operates. |
| service_hour | INTEGER | Hour associated with scheduled service. |
| scheduled_departure_count | BIGINT | Number of scheduled departures in the route-date-hour group. |
| represented_service_count | BIGINT | Number of represented service instances in the group. |

### 3.5 route_consistency.parquet

**Purpose:** Measures scheduled service consistency and variability across operating days.

| Column | Data Type | Description |
|---|---|---|
| route_id | VARCHAR | Unique route identifier. |
| route_short_name | VARCHAR | Route short name. |
| route_long_name | VARCHAR | Full route name. |
| day_type | VARCHAR | Day classification, such as weekday or weekend. |
| total_calendar_days | BIGINT | Number of calendar days in the analysis period. |
| active_days | BIGINT | Number of days with recorded scheduled service. |
| total_departures | DOUBLE | Total scheduled departures across the analysis period. |
| avg_daily_departures | DOUBLE | Average daily scheduled departures. |
| stddev_daily_departures | DOUBLE | Standard deviation of daily scheduled departures. |
| min_daily_departures | DOUBLE | Minimum daily scheduled departures. |
| max_daily_departures | DOUBLE | Maximum daily scheduled departures. |
| coefficient_of_variation | DOUBLE | Standard deviation divided by average daily departures, where defined. |
| variability_rank | BIGINT | Relative route variability ranking. |
| consistency_rank | BIGINT | Relative route consistency ranking. |

---

## 4. Important Metric Definitions

| Metric | Meaning |
|---|---|
| Scheduled departures | Timetabled departures represented in the GTFS data. |
| Scheduled trip definitions | Distinct scheduled trip records represented in an hourly grouping. |
| Scheduled stop visits | Scheduled stop-time records associated with a stop. |
| Distinct routes | Unique routes serving a stop. |
| Distinct trips | Unique trips serving a stop. |
| Average daily departures | Average scheduled departures per day. |
| Coefficient of variation | Relative variability of daily scheduled departures. |

**Important:** A scheduled trip definition is not necessarily a single vehicle movement on a particular date. Date-specific service instances depend on the operating calendar.

---

## 5. Dataset Scope

The current Gold layer contains:

- 1,922 route summary records.
- 17,279 stop summary records.
- 8,861 route-hour groups in the hourly frequency dataset.
- 349,129 route-date-hour groups in the daily frequency dataset.
- 61 operating dates in the daily frequency analysis period.

The analysis period for the daily frequency dataset is 26 November 2026 to 25 January 2027.

---

## 6. Data Quality

The Silver layer has a dedicated data quality audit.

Current audit results:

| Validation | Result |
|---|---:|
| Total checks | 14 |
| Passed | 14 |
| Failed | 0 |
| Overall status | PASS |

The audit covers:

- Geographic latitude and longitude boundaries.
- Negative arrival and departure time values.
- NULL values in selected geographic, timing and calendar columns.

Detailed results are available in:

`silver_data_quality_audit.json`

---

## 7. Storage Locations

| Layer | S3 Prefix | Format |
|---|---|---|
| Raw | raw/ | ZIP |
| Bronze | bronze/ | Parquet |
| Silver | silver/ | Parquet |
| Gold | gold/ | Parquet |
| Metadata | metadata/ | JSON |

**AWS Storage:**

- Bucket: `cloudpulse-data-lake-2026`
- Region: `ap-southeast-2`
- Service: Amazon S3
- Encryption: SSE-S3
