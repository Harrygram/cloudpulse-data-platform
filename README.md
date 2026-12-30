# CloudPulse
## SEQ Public Transport Data Engineering & Analytics Platform

CloudPulse is an end-to-end data engineering and analytics platform built around South East Queensland (SEQ) public transport data. It transforms Translink's scheduled GTFS data into validated, analytics-ready datasets and presents service patterns, route analytics and stop coverage through an interactive web dashboard.

The platform combines a Python-based ETL pipeline, DuckDB analytical processing, Apache Parquet storage, Amazon S3, AWS Glue Data Catalog, a Next.js dashboard and AWS-based cloud monitoring through automated serverless health checks.

**Live Dashboard:** https://cloudpulse-data-platform.vercel.app/  
**GitHub Repository:** https://github.com/Harrygram/cloudpulse-data-platform

---

## Project Overview

CloudPulse processes scheduled public transport data from Translink's SEQ GTFS feed through a structured **Bronze, Silver and Gold medallion architecture**.

The resulting analytical datasets support exploration of:

- Route frequency and scheduled departures.
- Hourly service patterns.
- Weekday and weekend service differences.
- Route peak service periods.
- Route service consistency and variability.
- Stop coverage and scheduled visits.
- Automated AWS Gold dataset availability monitoring.

## Key Results

| Metric | Result |
|---|---:|
| GTFS routes | 1,922 |
| Raw GTFS stops and stations | 17,279 |
| Ordinary stops (excluding stations) | 17,010 |
| Operating dates analysed | 61 |
| Scheduled departures | 1,097,330 |
| Gold analytical datasets | 5 |
| Pipeline orchestration stages | 15 |

**Data period:** 26 November 2026 – 25 January 2027.

These figures represent the currently processed dataset and may change when the source feed is refreshed.

---

## Architecture

CloudPulse combines a layered data engineering pipeline with a separate AWS monitoring workflow.

### Data Engineering Architecture

```mermaid
flowchart TD
    A["Translink SEQ GTFS Feed"] --> B["Raw GTFS Files"]
    B --> C["Bronze Layer"]
    C --> D["Silver Layer"]
    D --> E["Gold Layer"]
    E --> F["Python Analytics and Export"]
    F --> G["Next.js Dashboard"]

    E --> H["Amazon S3"]
    H --> I["AWS Glue Data Catalog"]
    I --> J["cloudpulse_analytics"]
    J --> K["Five Gold Tables"]

    style A fill:#1F3864,color:#fff
    style C fill:#A66A32,color:#fff
    style D fill:#64748b,color:#fff
    style E fill:#23845B,color:#fff
    style G fill:#5B4B9A,color:#fff
```

### AWS Monitoring Architecture

```mermaid
flowchart TD
    A["Amazon EventBridge"] -->|"Every 15 minutes"| B["AWS Lambda"]
    B -->|"Checks Gold Parquet objects"| C["Private Amazon S3"]
    C -->|"Writes health/health.json"| D["Health Snapshot"]
    D --> E["Next.js API Route"]
    E -->|"Server-side AWS SDK"| F["Dashboard AWS Health Page"]

    G["AWS IAM"] -.->|"Restricted permissions"| B
    G -.->|"Read-only snapshot access"| E

    style A fill:#9B6B20,color:#fff
    style B fill:#C45A25,color:#fff
    style C fill:#1F5B91,color:#fff
    style E fill:#1F3864,color:#fff
    style F fill:#5B4B9A,color:#fff
```

The monitoring workflow periodically checks the availability of the expected Gold datasets and publishes a health snapshot to private S3 storage. The Next.js API retrieves this snapshot using restricted, server-side AWS credentials.

---

## Technology Stack

| Area | Technologies |
|---|---|
| Programming | Python, SQL, TypeScript, JavaScript |
| Data processing | DuckDB, Pandas, NumPy |
| Data storage | Apache Parquet, PyArrow |
| Data analytics | Plotly, Recharts |
| Frontend | Next.js, React, Tailwind CSS |
| Mapping | Leaflet, React Leaflet |
| Cloud storage | Amazon S3 |
| Data cataloguing | AWS Glue Data Catalog |
| Serverless computing | AWS Lambda |
| Scheduled automation | Amazon EventBridge |
| Cloud security | AWS IAM |
| Monitoring and logging | Amazon CloudWatch |
| AWS integration | AWS SDK for JavaScript v3 |
| Testing | Pytest, Ruff |
| CI/CD | GitHub Actions |

---

## Data Pipeline

CloudPulse uses a layered data architecture to organise the processing of the source GTFS feed.

### 1. Bronze Layer

The Bronze layer handles initial ingestion of the source GTFS dataset.

- Ingests the original GTFS files.
- Converts raw GTFS tables into Parquet format.
- Preserves the source data structure for downstream processing.
- Performs initial ingestion validation.

### 2. Silver Layer

The Silver layer cleans and standardises the ingested data.

- Applies data type conversions.
- Handles GTFS time values.
- Standardises data for downstream analytical processing.
- Performs data quality checks.
- Audits null values, invalid coordinates and other data issues.

### 3. Gold Layer

The Gold layer produces five analytical datasets for downstream reporting and dashboard visualisation.

| Dataset | Purpose |
|---|---|
| `route_summary` | Route-level analytical summary |
| `stop_summary` | Stop-level analytical summary |
| `route_hourly_frequency` | Scheduled service frequency by hour |
| `route_daily_frequency` | Scheduled service frequency by route, date and hour |
| `route_consistency` | Route service consistency analysis |

### 4. Analytics and Export

Python analytics modules generate route, stop, hourly, peak-period, day-type and consistency analysis.

Processed analytical data is exported for consumption by the Next.js frontend.

---

## AWS Data Storage and Cataloguing

CloudPulse uses **Amazon S3 and AWS Glue Data Catalog** to organise its Gold analytical datasets.

### Amazon S3

Amazon S3 provides object storage for the platform's processed datasets.

- Stores the Gold analytical Parquet files.
- Separates data into structured storage prefixes.
- Stores the AWS monitoring health snapshot.
- Keeps the health snapshot private with public access blocked.

### AWS Glue Data Catalog

AWS Glue Data Catalog provides a central metadata catalogue for the Gold analytical datasets.

The Glue database is named:

`cloudpulse_analytics`

It contains five Glue tables corresponding to the five Gold datasets:

- `route_summary`
- `stop_summary`
- `route_hourly_frequency`
- `route_daily_frequency`
- `route_consistency`

The catalogue maintains metadata such as dataset schemas, column definitions and the corresponding S3 storage locations.

**S3 stores the actual Parquet data, while Glue Data Catalog stores the metadata describing that data.** This separates physical data storage from dataset discovery and metadata management.

---

## AWS Automated Health Monitoring

CloudPulse includes an automated AWS integration for monitoring the availability of its five Gold analytical datasets.

### Amazon EventBridge

- Runs the scheduled monitoring workflow every 15 minutes.
- Automatically triggers the health-check Lambda function.

### AWS Lambda

The `cloudpulse-gold-data-check` Lambda function:

- Checks the availability of five expected Gold Parquet objects in S3.
- Collects object metadata, including file size and last-modified timestamps.
- Determines the overall dataset availability status.
- Publishes a JSON health snapshot to S3.

### Amazon S3

The health snapshot is stored at:

`health/health.json`

The snapshot contains the monitoring result and dataset availability information. It remains in private S3 storage.

### AWS IAM

CloudPulse uses restricted IAM permissions to secure interactions between its cloud services and application.

- Applies restricted permissions to the Lambda execution role.
- Uses a dedicated read-only IAM identity for the frontend API.
- Limits the frontend identity to reading the specific health snapshot object.
- Keeps AWS credentials on the server side rather than exposing them to the browser.

### Next.js API Integration

The Next.js API route uses AWS SDK for JavaScript v3 to retrieve the health snapshot from S3.

The production application reads the published snapshot rather than directly invoking the Lambda function.

### Amazon CloudWatch

Amazon CloudWatch provides Lambda execution logs for monitoring and troubleshooting.

**Monitoring scope:** The workflow checks the availability of the expected Gold S3 objects and collects their metadata. It does not perform a full validation of every Parquet file's contents or independently guarantee data freshness.

---

## Dashboard

The CloudPulse dashboard provides interactive views of processed SEQ public transport data.

Current sections include:

- Overview dashboard
- Route analytics
- Service patterns
- Peak hours
- Day comparison
- Scheduled visits
- Service consistency
- Service variability
- Stop coverage
- Stop distribution
- Data pipeline
- AWS health monitoring

**Explore the live dashboard:** https://cloudpulse-data-platform.vercel.app/

---

## Repository Structure

```text
cloudpulse-data-platform/
│
├── .github/
│   └── workflows/          # GitHub Actions CI workflow
│
├── data/
│   ├── raw/                # Source GTFS data
│   ├── bronze/             # Bronze Parquet datasets
│   ├── silver/             # Silver Parquet datasets
│   └── gold/               # Gold analytical datasets
│
├── docs/                   # Project documentation
│
├── frontend/               # Next.js dashboard
│   └── src/
│       └── app/            # Dashboard pages and API routes
│
├── reports/                # Generated analytical reports
│
├── src/
│   ├── ingestion/          # GTFS inspection and profiling
│   ├── transformation/     # Bronze, Silver and Gold processing
│   ├── analytics/          # Analytical calculations and exports
│   └── validation/         # Data quality and reconciliation
│
├── tests/
│   ├── data_quality/       # Data quality tests
│   └── unit/               # Unit tests
│
├── requirements.txt
└── run_pipeline.py         # Main pipeline orchestration
```

---

## Getting Started

### Prerequisites

- Python 3.13
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Harrygram/cloudpulse-data-platform.git
cd cloudpulse-data-platform
```

### 2. Set Up the Python Environment

```bash
python -m venv .venv
```

Activate the environment on Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install the dependencies:

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Obtain the GTFS Dataset

Download the SEQ scheduled GTFS dataset from Translink:

https://gtfsrt.api.translink.com.au/gtfs/SEQ_SCH_GTFS.zip

Place the downloaded file at:

```text
data/raw/SEQ_SCH_GTFS.zip
```

### 4. Run the Data Pipeline

From the repository root:

```bash
python run_pipeline.py
```

The pipeline executes the ingestion, transformation, validation, analytical and dashboard export stages.

### 5. Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open:

http://localhost:3000

### 6. Configure AWS Health Monitoring

The AWS health integration requires appropriate AWS configuration and permissions.

Configure the following environment variables in the frontend's local `.env.local` file:

```env
AWS_REGION=ap-southeast-2
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
```

Use an IAM identity with permission to retrieve the health snapshot.

**Security:** Never commit AWS credentials, `.env.local` or other secret configuration files to the repository.

The deployed monitoring workflow is triggered automatically by EventBridge. Local development can retrieve the published health snapshot through the Next.js API when valid AWS configuration is supplied.

---

## Testing and Code Quality

CloudPulse includes unit and data quality tests.

Run the automated tests:

```bash
python -m pytest -v
```

Run Ruff checks:

```bash
ruff check .
```

Check the frontend TypeScript project:

```bash
cd frontend
npx tsc --noEmit
```

GitHub Actions runs the Python pipeline preparation, Ruff checks and automated tests on pushes and pull requests targeting the `main` branch.

---

## Data Source

The project uses scheduled public transport data published through the Translink SEQ GTFS feed.

**Source:** https://translink.com.au/

GTFS provides structured information about public transport agencies, routes, trips, stops, service calendars and scheduled stop times.

The analysis reflects scheduled service information rather than live vehicle positions or real-time arrival predictions.

---

## Current Scope and Limitations

- Focuses on scheduled SEQ public transport services.
- Analytical results depend on the downloaded GTFS feed.
- Does not currently model actual vehicle arrival performance.
- AWS monitoring checks Gold object availability rather than validating the full contents of every Parquet dataset.
- Health snapshot retrieval requires server-side AWS credentials.
- Automated monitoring runs every 15 minutes; it does not automatically refresh the underlying GTFS source data.

---

## Project Status

CloudPulse currently includes:

- An operational local data engineering pipeline.
- Bronze, Silver and Gold analytical data layers.
- Five Gold analytical datasets.
- An interactive Next.js analytics dashboard.
- Amazon S3 storage for processed datasets.
- AWS Glue Data Catalog with five registered Gold tables.
- AWS-based Gold dataset availability monitoring.
- Automated EventBridge scheduling and Lambda execution.
- Private S3 health snapshot storage.
- A server-side API integration for dashboard health reporting.
- GitHub Actions CI checks.

**Current development focus:** Documentation, testing evidence and portfolio presentation.

---

## Author

Developed as a data engineering and cloud analytics portfolio project.

**GitHub:** https://github.com/Harrygram
**Vercel:** https://cloudpulse-data-platform.vercel.app/aws-health