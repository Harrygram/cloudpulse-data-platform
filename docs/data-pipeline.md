# CloudPulse Data Pipeline

## 1. Overview

CloudPulse uses a Python-based data engineering pipeline to transform South East Queensland (SEQ) public transport GTFS data into structured, validated and analytics-ready datasets.

The pipeline follows a multi-layer architecture:

**Raw GTFS → Bronze → Silver → Gold → Analytics → Dashboard**

The pipeline is orchestrated through `run_pipeline.py`, which executes the processing and validation stages in sequence.

## 2. Source Dataset

**Source:** Translink SEQ Scheduled GTFS Feed

The source feed contains information about:

- Transport agencies
- Routes
- Trips
- Stops
- Stop times
- Service calendars
- Calendar exceptions
- Shapes
- Feed metadata

The downloaded GTFS archive is stored at:

`data/raw/SEQ_SCH_GTFS.zip`

### Source Dataset Statistics

| Metric | Value |
|---|---:|
| Agencies | 22 |
| Routes | 1,922 |
| Trips | 175,381 |
| Stops in source | 17,279 |
| Stop-time records | 4,603,778 |
| Calendar records | 233 |

## 3. Pipeline Architecture

```mermaid
flowchart TD
    A[Translink GTFS ZIP] --> B[Source Validation]
    B --> C[Bronze Ingestion]
    C --> D[Bronze Validation]
    D --> E[Silver Transformation]
    E --> F[Silver Validation]
    F --> G[Silver Data Quality Audit]
    G --> H[Gold Transformations]
    H --> I[Gold Validation]
    I --> J[Gold Metric Reconciliation]
    J --> K[Frequency Validation]
    K --> L[Route Consistency Analysis]
    L --> M[Dashboard JSON Export]
```

## 4. Bronze Layer

The Bronze layer converts the raw GTFS source tables into Parquet datasets.

Its purpose is to preserve a structured representation of the original source data and establish the foundation for downstream transformations.

The ingestion process handles the GTFS tables and writes the resulting datasets into:

`data/bronze/`

### Bronze Validation

Bronze validation checks the generated datasets to ensure that ingestion has completed successfully and the expected data is available.

The project produces nine Bronze Parquet datasets.

## 5. Silver Layer

The Silver layer prepares the ingested data for reliable analytical processing.

Transformation activities include:

- Data type standardisation
- Time-field conversion
- Handling invalid values
- Data consistency checks
- Preparation of structured Parquet datasets

The resulting datasets are stored in:

`data/silver/`

### Silver Data Quality

The pipeline includes validation and audit stages covering:

- Null-value checks
- Geographic coordinate validity
- Negative time values
- Data integrity
- Referential consistency

The recorded validation results include:

| Check | Result |
|---|---|
| Invalid latitude/longitude values | 0 |
| Negative time values | 0 |
| Null values in audited fields | 0 |
| Unmatched source references in initial validation | 0 |

These results reflect the checks performed by the project, rather than a guarantee that every possible data-quality issue has been eliminated.

## 6. Gold Layer

The Gold layer produces analytics-ready datasets using DuckDB and Parquet.

The project generates five primary Gold datasets.

| Dataset | Rows / Groups | Description |
|---|---:|---|
| `route_summary` | 1,922 | Route-level summary metrics |
| `stop_summary` | 17,279 | Stop-level summary metrics |
| `route_hourly_frequency` | 8,861 | Route and service-hour groups |
| `route_daily_frequency` | 349,129 | Route, operating-date and service-hour groups |
| `route_consistency` | Generated analysis | Route service consistency metrics |

The stop coverage dashboard excludes station records from its headline stop count, resulting in 17,010 analytical stops.

### Daily Frequency Dataset

The daily frequency dataset contains:

- 349,129 route-date-hour groups
- 1,097,330 scheduled departures
- 1,922 routes
- 61 operating dates

**Operating period:** 26 November 2026 – 25 January 2027.

The dataset supports analysis of scheduled service frequency across routes, dates and hours.

## 7. Pipeline Orchestration

The pipeline is orchestrated by:

`run_pipeline.py`

It executes 15 stages in sequence.

| Stage | Pipeline Activity | Purpose |
|---:|---|---|
| 1 | GTFS Source Validation | Validate the source feed |
| 2 | Bronze Ingestion | Generate Bronze Parquet datasets |
| 3 | Bronze Validation | Validate Bronze outputs |
| 4 | Silver Transformation | Standardise and transform data |
| 5 | Silver Validation | Validate Silver outputs |
| 6 | Silver Data Quality Audit | Audit data quality |
| 7 | Gold Summary Transformation | Generate route and stop summaries |
| 8 | Hourly Frequency Transformation | Generate hourly service metrics |
| 9 | Daily Frequency Transformation | Generate daily service metrics |
| 10 | Gold Validation | Validate Gold outputs |
| 11 | Gold Metric Reconciliation | Reconcile analytical metrics |
| 12 | Hourly Frequency Validation | Validate hourly frequency data |
| 13 | Daily Frequency Validation | Validate daily frequency data |
| 14 | Route Consistency Analysis | Generate consistency analysis |
| 15 | Dashboard JSON Export | Export data for the frontend |

The orchestrator uses validation results to determine whether processing can continue. A failed validation stage stops the pipeline rather than allowing subsequent stages to proceed with invalid outputs.

## 8. Analytics and Dashboard Integration

The Gold datasets provide the foundation for the analytics layer.

The analytics modules generate insights covering:

- Route frequency
- Weekday and weekend service differences
- Hourly service patterns
- Route peak hours
- Service consistency
- Service variability
- Stop coverage and distribution

Dashboard-ready data is exported for the Next.js frontend.

The frontend presents these results through interactive charts, summary metrics and geographical visualisations.

## 9. Testing and Validation

CloudPulse includes automated tests under `tests/`.

The test suite covers:

- Primary-key integrity
- Referential integrity
- Silver data quality
- Gold transformation logic
- Silver time conversion
- Silver type conversions

The project also uses:

- **Pytest** for automated tests
- **Ruff** for Python linting
- **Pipeline validation modules** for dataset checks
- **Metric reconciliation** for analytical consistency

## 10. Output Locations

| Layer | Location |
|---|---|
| Raw source | `data/raw/` |
| Bronze | `data/bronze/` |
| Silver | `data/silver/` |
| Gold | `data/gold/` |
| Analytics reports | `reports/` |
| Pipeline source code | `src/` |
| Automated tests | `tests/` |
| Dashboard | `frontend/` |

## 11. Pipeline Scope and Limitations

The current pipeline is designed around scheduled GTFS data.

Its current scope includes:

- Local ingestion and transformation
- Bronze, Silver and Gold processing
- Data-quality validation
- Analytical dataset generation
- Dashboard data export

The pipeline does not currently implement continuous streaming ingestion or automatic scheduled execution in AWS.

The Gold datasets are uploaded to Amazon S3 separately for the AWS health-monitoring integration.

## 12. Summary

The CloudPulse data pipeline demonstrates an end-to-end data engineering workflow, from raw public transport data ingestion to validated analytical datasets and dashboard integration.

Its layered architecture separates ingestion, transformation, validation and analytical processing, making the workflow easier to understand, test and extend.