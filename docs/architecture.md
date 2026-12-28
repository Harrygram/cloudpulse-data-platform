# CloudPulse Architecture

## 1. Overview

CloudPulse is a public transport data engineering and analytics platform built around the South East Queensland (SEQ) scheduled public transport network.

The platform transforms raw General Transit Feed Specification (GTFS) data from Translink into validated, analytics-ready Parquet datasets. These datasets power a Next.js dashboard containing route analytics, service patterns, peak-hour analysis, service consistency, and stop coverage insights.

CloudPulse also integrates selected Gold datasets with Amazon S3 and uses AWS Lambda to check dataset availability and storage metadata.

## 2. High-Level Architecture

```mermaid
flowchart TD
    A[Translink SEQ GTFS Feed] --> B[Python Data Ingestion]
    B --> C[Bronze Layer]
    C --> D[Silver Transformation]
    D --> E[Data Quality Validation]
    E --> F[Gold Transformation]
    F --> G[Gold Parquet Datasets]

    G --> H[Analytics and Analysis]
    H --> I[Dashboard JSON Export]
    I --> J[Next.js Dashboard]

    G --> K[Amazon S3]
    K --> L[AWS Lambda]
    L --> M[Next.js API Route]
    M --> N[AWS Health Dashboard]

    O[GitHub Actions] --> P[Automated Testing and Linting]
```

## 3. Data Source

CloudPulse uses the scheduled GTFS feed provided by Translink for South East Queensland.

The feed contains public transport information such as:

- Agencies
- Routes
- Trips
- Stops
- Stop times
- Service calendars
- Calendar exceptions
- Shapes and feed metadata

The source data is downloaded and stored locally before processing.

## 4. Data Engineering Pipeline

The Python pipeline is orchestrated through `run_pipeline.py` and consists of 15 stages.

### Bronze Layer

The Bronze layer ingests the raw GTFS files and converts the source tables into Parquet format.

Its purpose is to establish a structured, locally accessible representation of the original dataset.

### Silver Layer

The Silver layer transforms and standardises the Bronze datasets.

Processing includes:

- Data type conversion
- Time standardisation
- Handling invalid or missing values
- Data consistency checks
- Data quality auditing

Validation checks help ensure that downstream analytics use reliable data.

### Gold Layer

The Gold layer produces analytics-ready datasets using DuckDB and Parquet.

The five primary Gold datasets are:

| Dataset | Purpose |
|---|---|
| `route_summary` | Route-level summary metrics |
| `stop_summary` | Stop-level summary metrics |
| `route_hourly_frequency` | Scheduled service frequency by hour |
| `route_daily_frequency` | Scheduled departures by route, date and hour |
| `route_consistency` | Route service consistency and variability |

Gold validation and reconciliation stages check the resulting datasets before analytics and dashboard export.

## 5. Analytics Layer

The analytics layer uses Python and DuckDB to generate insights from the Gold datasets.

It includes:

- Route frequency analysis
- Weekday versus weekend comparisons
- Hourly service patterns
- Route peak-hour analysis
- Service consistency and variability
- Stop coverage and distribution

Processed dashboard data is exported for consumption by the Next.js frontend.

## 6. Frontend Architecture

The frontend is built using Next.js, React and TypeScript.

It presents the processed transport data through interactive dashboards and visualisations.

Key sections include:

- Overview dashboard
- Route analytics
- Service patterns
- Weekday and weekend comparisons
- Peak-hour analysis
- Scheduled visits
- Service consistency
- Service variability
- Stop coverage and distribution
- Data pipeline information
- AWS health monitoring
- Project information

Recharts is used for chart visualisations, while Leaflet and React Leaflet support geographical stop distribution visualisation.

## 7. AWS Infrastructure

CloudPulse includes a separate AWS integration for monitoring the availability of its Gold datasets.

### Amazon S3

The five Gold Parquet datasets are stored in the private S3 bucket:

`cloudpulse-data-lake-2026`

The S3 bucket acts as the cloud storage location for the selected analytics outputs.

### AWS Lambda

The Lambda function `cloudpulse-gold-data-check` checks the availability of the expected Gold dataset objects.

It reports:

- Expected dataset count
- Available dataset count
- Missing or inaccessible datasets
- Object storage sizes
- Overall health status

### IAM

AWS IAM provides restricted permissions for the integration.

The Lambda execution role has read-only access to the relevant Gold objects and permissions for CloudWatch logging.

The local development IAM identity has permission to invoke the specific Lambda function.

### Next.js API Route

The frontend communicates with Lambda through:

`/api/aws-health`

The API route uses the AWS SDK for JavaScript to invoke the Lambda function and return its results to the frontend.

The route is currently restricted to local development until proper production authentication is implemented.

### AWS Health Dashboard

The AWS Health page presents the results of the Lambda check, including dataset availability and storage information.

The current integration performs manual checks. Scheduled monitoring and automated data uploads are not implemented.

## 8. CI and Automated Testing

GitHub Actions provides an automated CI workflow.

The current workflow:

1. Checks out the repository.
2. Sets up Python.
3. Installs project dependencies.
4. Downloads the Translink GTFS feed.
5. Generates Bronze data.
6. Generates Silver data.
7. Runs Ruff lint checks.
8. Executes automated pytest tests.

The workflow focuses on Bronze and Silver generation, linting and automated tests. It does not currently deploy AWS infrastructure or execute the complete Gold pipeline.

## 9. Technology Stack

| Area | Technologies |
|---|---|
| Programming | Python, SQL, TypeScript |
| Data processing | DuckDB, Pandas, PyArrow |
| Storage format | Apache Parquet |
| Frontend | Next.js, React |
| Visualisation | Recharts, Plotly |
| Mapping | Leaflet, React Leaflet |
| Cloud storage | Amazon S3 |
| Serverless computing | AWS Lambda |
| Access management | AWS IAM |
| Monitoring and logs | Amazon CloudWatch |
| Cloud integration | AWS SDK for JavaScript |
| Testing | Pytest, Ruff |
| CI | GitHub Actions |

## 10. Current Scope and Limitations

CloudPulse is a portfolio project demonstrating data engineering, analytics, frontend development and cloud integration.

The current implementation has the following boundaries:

- The GTFS source represents scheduled services rather than live vehicle positions.
- Data ingestion and transformation are run through the local Python pipeline.
- Gold datasets are uploaded to S3 as a separate cloud-storage step.
- AWS health checks are manually invoked.
- Automated scheduled monitoring is not configured.
- The AWS API integration is restricted to local development pending production authentication.
- The current AWS health check verifies dataset object availability and storage metadata, not the full contents or schema of every Parquet file.

These boundaries distinguish implemented functionality from potential future enhancements.