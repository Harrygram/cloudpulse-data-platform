
from collections.abc import Callable

from src.analytics.export_dashboard_data import export_dashboard_data
from src.analytics.route_consistency_analysis import (
    run_route_consistency_analysis,
)
from src.transformation.bronze import run_bronze_ingestion
from src.transformation.gold import run_gold_transformation
from src.transformation.gold_daily_frequency import build_daily_frequency
from src.transformation.gold_frequency import run_frequency_transformation
from src.transformation.silver import run_silver_transformation
from src.validation.audit_silver import audit_silver
from src.validation.validate_bronze import validate_bronze
from src.validation.validate_daily_frequency import validate_daily_frequency
from src.validation.validate_frequency import validate_frequency
from src.validation.validate_gold import validate_gold
from src.validation.validate_gold_metrics import validate_gold_metrics
from src.validation.validate_gtfs import validate_gtfs
from src.validation.validate_silver import validate_silver


def run_stage(
    name: str,
    function: Callable,
    validator: bool = False,
) -> bool:
    print("\n" + "=" * 65)
    print(f"PIPELINE STAGE: {name}")
    print("=" * 65)

    try:
        result = function()

        if result is False:
            print(f"\nFAILED: {name}")
            return False

        if validator and result is not True:
            print(f"\nFAILED: {name} did not return True")
            return False

        print(f"\nCOMPLETED: {name}")
        return True

    except (OSError, ValueError, RuntimeError) as error:
        print(f"\nERROR: {name}")
        print(f"Reason: {error}")
        return False


def run_pipeline() -> bool:
    print("\n" + "#" * 65)
    print("CLOUDPULSE DATA PIPELINE")
    print("#" * 65)

    stages = [
        ("GTFS Source Validation", validate_gtfs, True),
        ("Bronze Ingestion", run_bronze_ingestion, False),
        ("Bronze Validation", validate_bronze, True),
        ("Silver Transformation", run_silver_transformation, False),
        ("Silver Validation", validate_silver, True),
        ("Silver Data Quality Audit", audit_silver, True),
        ("Gold Summary Transformation", run_gold_transformation, False),
        ("Hourly Frequency Transformation", run_frequency_transformation, False),
        ("Daily Frequency Transformation", build_daily_frequency, False),
        ("Gold Validation", validate_gold, True),
        ("Gold Metric Reconciliation", validate_gold_metrics, True),
        ("Hourly Frequency Validation", validate_frequency, True),
        ("Daily Frequency Validation", validate_daily_frequency, True),
        ("Route Consistency Analysis", run_route_consistency_analysis, False),
        ("Dashboard JSON Export", export_dashboard_data, False),
    ]

    completed_stages = []

    for name, function, validator in stages:
        success = run_stage(name, function, validator)

        if not success:
            print("\n" + "#" * 65)
            print("CLOUDPULSE PIPELINE FAILED")
            print(f"Failed stage: {name}")
            print(f"Completed stages: {len(completed_stages)}/{len(stages)}")
            print("#" * 65)
            return False

        completed_stages.append(name)

    print("\n" + "#" * 65)
    print("CLOUDPULSE PIPELINE COMPLETED SUCCESSFULLY")
    print(f"Completed stages: {len(completed_stages)}/{len(stages)}")
    print("Bronze, Silver, Gold and dashboard exports are ready.")
    print("#" * 65)

    return True


if __name__ == "__main__":
    success = run_pipeline()

    if not success:
        raise SystemExit(1)
