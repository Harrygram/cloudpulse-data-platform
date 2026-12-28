
# CloudPulse

### SEQ Public Transport Data Engineering & Analytics Platform

CloudPulse is an end-to-end data engineering and analytics project built around South East Queensland (SEQ) public transport data. It transforms scheduled GTFS data into validated analytical datasets and presents service patterns, route performance and stop coverage through an interactive web dashboard.

The project combines a Python-based data pipeline, analytical processing with DuckDB, Parquet data storage, a Next.js dashboard and AWS-based data availability monitoring.

**Repository:** https://github.com/Harrygram/cloudpulse-data-platform

---

## Project Overview

CloudPulse processes scheduled public transport data from Translink's SEQ GTFS feed through a structured Bronze, Silver and Gold data architecture.

The resulting datasets support analysis of:

- Route frequency and scheduled departures.
- Hourly service patterns.
- Weekday and weekend service differences.
- Route peak service periods.
- Route service consistency and variability.
- Stop coverage and scheduled visits.
- AWS-hosted Gold dataset availability.

## Key Results

| Metric | Result |
|---|---:|
| GTFS routes | 1,922 |
| Raw GTFS stops | 17,279 |
| Analytical stops (excluding stations) | 17,010 |
| Operating dates analysed | 61 |
| Scheduled departures | 1,097,330 |
| Gold analytical datasets | 5 |
| Pipeline orchestration stages | 15 |

**Data period:** 26 November 2026 – 25 January 2027.

These figures represent the current processed dataset and may change when the source feed is refreshed.

---

## Architecture

```mermaid
flowchart TD
    A["Translink SEQ GTFS Feed"] --> B["Python Ingestion"]
    B --> C["Bronze Layer"]
    C --> D["Silver Transformation"]
    D --> E["Data Quality Validation"]
    E --> F["Gold Transformation"]
    F --> G["Gold Parquet Datasets"]
    G --> H["Analytics and Dashboard Export"]
    H --> I["Next.js Dashboard"]

    G --> J["Amazon S3"]
    J --> K["AWS Lambda"]
    K --> L["Next.js API Route"]
    L --> M["AWS Health Dashboard"]

    N["GitHub Actions"] --> O["Linting and Automated Tests"]
```

## Technology Stack

| Area | Technologies |
|---|---|
| Programming | Python, SQL, TypeScript, JavaScript |
| Data processing | DuckDB, Pandas, NumPy |
| Data storage | Apache Parquet, PyArrow |
| Analytics | Plotly, Recharts |
| Frontend | Next.js, React, Tailwind CSS |
| Mapping | Leaflet, React Leaflet |
| Cloud | Amazon S3, AWS Lambda, AWS IAM, Amazon CloudWatch |
| AWS integration | AWS SDK for JavaScript v3 |
| Testing | Pytest, Ruff |
| CI/CD | GitHub Actions |

---

## Data Pipeline

CloudPulse uses a layered data architecture.

### 1. Bronze Layer

- Ingests the source GTFS dataset.
- Converts raw GTFS tables into Parquet format.
- Preserves the source data structure for downstream processing.
- Performs initial ingestion validation.

### 2. Silver Layer

- Cleans and standardises the ingested data.
- Applies data type conversions.
- Handles GTFS time values.
- Performs data quality checks.
- Audits null values, invalid coordinates and other data issues.

### 3. Gold Layer

Produces analytical datasets for downstream reporting:

| Dataset | Purpose |
|---|---|
| `route_summary` | Route-level analytical summary |
| `stop_summary` | Stop-level analytical summary |
| `route_hourly_frequency` | Scheduled service frequency by hour |
| `route_daily_frequency` | Scheduled service frequency by route, date and hour |
| `route_consistency` | Route service consistency analysis |

### 4. Analytics and Export

Python analytics modules generate route, stop, hourly, peak-period, day-type and consistency analysis.

Dashboard data is exported for consumption by the Next.js frontend.

---

## Dashboard

The CloudPulse dashboard provides interactive views of the processed public transport data.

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

---

## AWS Integration

CloudPulse includes an AWS integration for monitoring the availability of its Gold analytical datasets.

The current implementation uses:

- **Amazon S3:** Stores the five Gold Parquet datasets.
- **AWS Lambda:** Checks the availability of the expected Gold objects.
- **AWS IAM:** Applies restricted permissions for the Lambda execution role and local invocation.
- **Amazon CloudWatch:** Provides Lambda execution logging.
- **AWS SDK for JavaScript v3:** Connects the Next.js API route to Lambda.

The AWS health check reports dataset availability and object metadata.

**Current scope:** This is a manually invoked availability check. It does not currently provide scheduled monitoring, automated data ingestion into S3 or production deployment.

The AWS health API route is restricted to local development until authentication is implemented.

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

### 1. Clone the repository

```bash
git clone https://github.com/Harrygram/cloudpulse-data-platform.git
cd cloudpulse-data-platform
```

### 2. Set up the Python environment

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 3. Obtain the GTFS dataset

Download the SEQ scheduled GTFS dataset from Translink:

https://gtfsrt.api.translink.com.au/gtfs/SEQ_SCH_GTFS.zip

Place the downloaded file at:

```text
data/raw/SEQ_SCH_GTFS.zip
```

### 4. Run the data pipeline

From the repository root:

```powershell
python run_pipeline.py
```

The pipeline executes the ingestion, transformation, validation, analytical and dashboard export stages.

### 5. Start the frontend

Open another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open:

http://localhost:3000

### 6. AWS health monitoring

The AWS health integration requires the appropriate AWS configuration and permissions.

Do not commit AWS credentials or `.env.local` to the repository. Configure the required environment variables locally before using the AWS health functionality.

---

## Testing and Code Quality

CloudPulse includes unit and data quality tests.

Run the automated tests:

```powershell
python -m pytest -v
```

Run Ruff checks:

```powershell
ruff check .
```

Check the frontend TypeScript project:

```powershell
cd frontend
npx tsc --noEmit
```

GitHub Actions runs the Python pipeline preparation, Ruff checks and automated tests on pushes and pull requests targeting the `main` branch.

---

## Data Source

The project uses scheduled public transport data published through the Translink SEQ GTFS feed.

Source: https://translink.com.au/

GTFS provides structured information about public transport agencies, routes, trips, stops, service calendars and scheduled stop times.

The analysis reflects scheduled service information rather than live vehicle positions or real-time arrival predictions.

---

## Current Scope and Limitations

- Focuses on scheduled SEQ public transport services.
- Analytical results depend on the downloaded GTFS feed.
- Does not currently model actual vehicle arrival performance.
- AWS monitoring checks Gold object availability rather than validating the full contents of every Parquet dataset.
- AWS health API access is restricted to local development pending authentication.
- AWS checks are manually invoked rather than scheduled.

---

## Project Status

CloudPulse has an operational local data pipeline, analytical dashboard and AWS Gold dataset availability integration.

Current development focus: documentation, testing evidence and portfolio presentation.

---

## Author

Developed as a data engineering and cloud analytics portfolio project.

**GitHub:** https://github.com/Harrygram
