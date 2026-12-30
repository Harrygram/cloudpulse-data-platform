# CloudPulse Architecture

## 1. Overview

CloudPulse is an end-to-end public transport data engineering and analytics platform built around the South East Queensland (SEQ) scheduled public transport network.

The platform transforms raw General Transit Feed Specification (GTFS) data from Translink into validated, analytics-ready Parquet datasets. These datasets power a Next.js dashboard containing route analytics, service patterns, peak-hour analysis, service consistency and stop coverage insights.

CloudPulse implements a Bronze, Silver and Gold medallion architecture using Python and DuckDB for data processing. Amazon S3 provides cloud storage for the Gold analytical datasets, while AWS Glue Data Catalog maintains their metadata and table definitions.

The platform also integrates AWS Lambda, Amazon EventBridge and AWS IAM to automate dataset availability monitoring through a serverless workflow. Monitoring results are stored as a health snapshot in private S3 storage and retrieved by the Next.js application through a secure API integration.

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

    G --> K[Amazon S3 Data Lake]
    K --> L[AWS Glue Data Catalog]
    L --> M[cloudpulse_analytics Database]

    N[Amazon EventBridge] -->|Every 15 minutes| O[AWS Lambda]
    O -->|Checks Gold objects| K
    O -->|Publishes health snapshot| P[Private S3 Health Storage]
    P --> Q[Next.js API Route]
    Q --> R[AWS Health Dashboard]

    S[GitHub Actions] --> T[Automated Testing and Linting]
```

The architecture separates data processing, analytical storage, metadata management, application development and infrastructure monitoring.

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

Its purpose is to establish a structured, locally accessible representation of the original dataset while preserving the source information for downstream processing.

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

The frontend also communicates with AWS infrastructure through a server-side Next.js API route, keeping AWS credentials out of the browser.

## 7. AWS Infrastructure

CloudPulse integrates several AWS services for cloud storage, metadata management, automated monitoring and access control.

### Amazon S3

Amazon S3 provides cloud storage for the Gold analytical datasets.

The private S3 bucket is:

`cloudpulse-data-lake-2026`

The bucket contains the Gold Parquet outputs and a separate health monitoring snapshot.

The Gold datasets are stored under the Gold storage prefix, while the monitoring report is published at:

`health/health.json`

The S3 bucket has public access blocked and uses server-side encryption.

### AWS Glue Data Catalog

AWS Glue Data Catalog provides centralised metadata management for the five Gold analytical datasets.

The Glue database is:

`cloudpulse_analytics`

It contains five catalogue tables corresponding to the Gold datasets.

The Data Catalog maintains information such as:

- Table definitions
- Column and schema metadata
- Corresponding S3 storage locations
- Dataset metadata for analytical discovery

**S3 and Glue serve different purposes:** Amazon S3 stores the actual Parquet data, while Glue maintains the metadata describing those datasets.

Glue is a metadata management component rather than an additional ETL layer. The existing Bronze, Silver and Gold processing architecture remains unchanged.

### AWS Lambda

The Lambda function:

`cloudpulse-gold-data-check`

performs automated availability checks on the five expected Gold Parquet objects stored in S3.

It checks and reports:

- Expected dataset count
- Available dataset count
- Missing or inaccessible datasets
- Object storage sizes
- Last-modified metadata
- Overall health status

The function publishes its results as a JSON health snapshot to the private S3 health storage location.

The health checker verifies object availability and metadata. It does not validate the full Parquet contents, schemas or Glue catalogue metadata.

### Amazon EventBridge

Amazon EventBridge provides scheduled automation for the infrastructure health monitoring workflow.

The rule:

`cloudpulse-health-check-every-15-minutes`

triggers the Lambda health-check function every 15 minutes.

This allows CloudPulse to maintain an automatically refreshed health snapshot without requiring the dashboard to invoke Lambda directly.

EventBridge schedules the health monitoring process; it does not currently schedule or rerun the complete Python ETL pipeline.

### AWS IAM

AWS IAM controls access between CloudPulse and its AWS resources through restricted permissions.

The integration uses separate identities for Lambda execution and application-side health snapshot retrieval.

**Lambda execution role**

The Lambda execution role has permissions to:

- Read the relevant Gold objects in S3.
- Write the health snapshot to the designated S3 location.
- Publish execution logs to Amazon CloudWatch.

**Vercel health reader IAM user**

The dedicated IAM user:

`cloudpulse-vercel-health-reader`

is configured for application-side health snapshot retrieval.

Its restricted access allows it to retrieve:

`arn:aws:s3:::cloudpulse-data-lake-2026/health/health.json`

It does not require access to the Gold Parquet datasets, bucket listing, Lambda invocation or S3 write operations.

AWS credentials are configured as server-side environment variables in the deployed application and are not exposed to the browser.

### Amazon CloudWatch

Amazon CloudWatch provides logging for the Lambda execution environment.

It supports visibility into health-check execution and application infrastructure activity.

### Next.js API Route

The frontend communicates with the AWS health monitoring system through:

`/api/aws-health`

The API route uses the AWS SDK for JavaScript v3, specifically Amazon S3 integration, to retrieve the latest `health/health.json` snapshot.

The API performs a read operation against the private S3 object using the dedicated application's AWS credentials.

It does not invoke Lambda directly. The health snapshot is already generated by the scheduled EventBridge and Lambda workflow.

### AWS Health Dashboard

The AWS Health page presents the latest monitoring snapshot retrieved through the Next.js API.

It provides:

- Overall infrastructure health status
- Available and missing dataset counts
- Gold dataset availability
- S3 object storage sizes
- Last-modified timestamps
- Storage distribution visualisations

The dashboard retrieves the latest published snapshot when the user selects Refresh Status.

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
| Visualisation | Recharts |
| Mapping | Leaflet, React Leaflet |
| Cloud storage | Amazon S3 |
| Metadata management | AWS Glue Data Catalog |
| Serverless computing | AWS Lambda |
| Scheduled automation | Amazon EventBridge |
| Access management | AWS IAM |
| Monitoring and logs | Amazon CloudWatch |
| Cloud integration | AWS SDK for JavaScript v3 |
| Testing | Pytest, Ruff |
| CI | GitHub Actions |

## 10. Current Scope and Limitations

CloudPulse is a portfolio project demonstrating data engineering, analytics, frontend development and cloud integration.

The current implementation has the following boundaries:

- The GTFS source represents scheduled services rather than live vehicle positions.
- Data ingestion and transformation are run through the local Python pipeline.
- Gold datasets are uploaded to S3 as a separate cloud-storage step.
- AWS Glue Data Catalog maintains metadata for the five Gold datasets but does not perform the ETL transformations.
- EventBridge automatically triggers infrastructure health checks every 15 minutes.
- The health checker verifies S3 object availability and storage metadata, not the full contents or schema of every Parquet file.
- The monitoring workflow does not currently validate Glue catalogue metadata.
- The automated monitoring workflow does not rerun the ETL pipeline or perform automatic recovery.
- GitHub Actions does not currently deploy AWS infrastructure or execute the complete Gold pipeline.

These boundaries distinguish implemented functionality from potential future enhancements.
