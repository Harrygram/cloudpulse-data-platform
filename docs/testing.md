# CloudPulse Testing & Quality Assurance

## 1. Overview

CloudPulse uses automated testing, data quality validation, and frontend type checking to help ensure that the data pipeline and dashboard operate reliably.

Testing covers:
- GTFS source data validation.
- Bronze, Silver, and Gold data quality.
- Primary key and referential integrity.
- Data transformation logic.
- Time and data type conversions.
- Frontend TypeScript compilation.
- Continuous integration through GitHub Actions.

## 2. Testing Frameworks and Tools

| Tool | Purpose |
|---|---|
| pytest | Automated Python testing |
| Ruff | Python linting and code quality |
| DuckDB | Data inspection and validation |
| Pandas | Data transformation checks |
| TypeScript | Frontend type checking |
| GitHub Actions | Automated CI testing |

## 3. Python Unit Tests

Unit tests verify individual transformation functions and data processing behaviour.

Test files:

- `tests/unit/test_gold_transformations.py`
- `tests/unit/test_silver_time_conversion.py`
- `tests/unit/test_silver_type_conversions.py`

These tests cover:
- Gold transformation logic.
- Time conversion from GTFS formats.
- Silver-layer data type conversions.
- Expected outputs from transformation functions.

## 4. Data Quality Tests

Data quality tests check whether transformed datasets meet expected integrity requirements.

Test files:

- `tests/data_quality/test_primary_key_integrity.py`
- `tests/data_quality/test_referential_integrity.py`
- `tests/data_quality/test_silver_data_quality.py`

Validation areas include:

| Area | Validation |
|---|---|
| Primary keys | Checks uniqueness and integrity of key fields |
| Referential integrity | Checks relationships between GTFS datasets |
| Null values | Checks required fields for missing values |
| Geographic data | Checks latitude and longitude validity |
| Time values | Checks for invalid or negative time values |
| Data types | Checks expected field types |

## 5. Pipeline Validation

The pipeline includes validation stages to detect data issues before downstream transformations continue.

The validation workflow includes:

1. GTFS source validation.
2. Bronze dataset validation.
3. Silver dataset validation.
4. Silver data quality audit.
5. Gold dataset validation.
6. Gold metric reconciliation.
7. Hourly frequency validation.
8. Daily frequency validation.

The pipeline is designed to stop when a required validation stage fails.

## 6. Running Tests Locally

Run the following commands from the project root.

### Run all automated tests

```powershell
python -m pytest -v
```

### Run unit tests only

```powershell
python -m pytest tests/unit -v
```

### Run data quality tests only

```powershell
python -m pytest tests/data_quality -v
```

### Run Python lint checks

```powershell
ruff check .
```

### Check frontend TypeScript

```powershell
cd frontend
npx tsc --noEmit
```

## 7. Continuous Integration

CloudPulse uses GitHub Actions to automate testing when changes are pushed to the `main` branch or when a pull request targets `main`.

The CI workflow performs the following tasks:

1. Checks out the repository.
2. Sets up Python 3.13.
3. Installs Python dependencies.
4. Downloads the SEQ GTFS dataset.
5. Generates Bronze data.
6. Generates Silver data.
7. Runs Ruff lint checks.
8. Executes the automated pytest suite.

This workflow provides an automated quality check for the core data pipeline.

**Note:** The current CI workflow does not deploy AWS infrastructure or execute the complete Gold transformation pipeline.

## 8. Validation Results

During local development, the following data quality checks were completed successfully:

| Validation | Result |
|---|---|
| GTFS referential integrity | Passed |
| Bronze validation | Passed |
| Silver validation | Passed |
| Silver data quality audit | Passed |
| Gold validation | Passed |
| Gold metric reconciliation | Passed |
| Hourly frequency validation | Passed |
| Daily frequency validation | Passed |
| Frontend TypeScript check | Passed |

The validation results reflect the development dataset and local testing performed during the project.

## 9. AWS Health Check Testing

The AWS integration includes a Lambda-based Gold dataset availability check.

The health check verifies whether the five expected Gold Parquet objects are accessible in the configured Amazon S3 bucket.

The successful test returned:

- Total datasets: 5
- Available datasets: 5
- Missing or error: 0
- Overall status: HEALTHY

This check verifies S3 object availability and access. It does not independently validate the internal Parquet schemas or data contents.

## 10. Testing Limitations

Current testing focuses on the Python data pipeline, data quality, frontend type checking, and AWS Gold object availability.

The following remain outside the current automated test coverage:

- Full end-to-end browser testing.
- Automated frontend component tests.
- Automated AWS infrastructure deployment tests.
- Scheduled AWS health checks.
- Production authentication and authorization testing.

These areas can be expanded as CloudPulse moves towards a more production-oriented deployment.

## 11. Conclusion

CloudPulse combines automated Python tests, data quality validation, frontend type checking, and GitHub Actions to support reliable data processing and dashboard development.

The testing approach helps identify data integrity issues early and provides a foundation for future improvements to the platform.