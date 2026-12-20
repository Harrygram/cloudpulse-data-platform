import duckdb
import pytest

from src.validation.audit_silver import run_silver_checks


@pytest.fixture
def silver_audit_results():
    connection = duckdb.connect(":memory:")

    try:
        return run_silver_checks(connection)
    finally:
        connection.close()


def test_no_invalid_silver_values(silver_audit_results):
    """All audited Silver values should pass validity checks."""

    for check in silver_audit_results["invalid_checks"]:
        assert check["count"] == 0, (
            f"{check['table']}: {check['description']} "
            f"found {check['count']} invalid rows"
        )


def test_no_nulls_in_required_silver_columns(silver_audit_results):
    """Required Silver columns should not contain NULL values."""

    for check in silver_audit_results["null_checks"]:
        assert check["count"] == 0, (
            f"{check['table']}.{check['column']} contains {check['count']} NULL values"
        )
