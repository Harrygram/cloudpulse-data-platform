import pandas as pd
import pytest


@pytest.fixture
def sample_routes():
    """Small sample of GTFS routes."""
    return pd.DataFrame(
        {
            "route_id": ["R1", "R2", "R3"],
            "agency_id": ["A1", "A1", "A2"],
            "route_short_name": ["10", "20", "30"],
            "route_long_name": [
                "City to University",
                "Airport Express",
                "Suburban Connector",
            ],
            "route_type": ["3", "2", "3"],
        }
    )


@pytest.fixture
def sample_trips():
    """Small sample of GTFS trips."""
    return pd.DataFrame(
        {
            "trip_id": ["T1", "T2", "T3"],
            "route_id": ["R1", "R1", "R2"],
            "service_id": ["S1", "S1", "S2"],
            "direction_id": [0, 1, 0],
        }
    )


@pytest.fixture
def sample_stops():
    """Small sample of GTFS stops."""
    return pd.DataFrame(
        {
            "stop_id": ["ST1", "ST2", "ST3"],
            "stop_name": ["Central Station", "University", "Airport"],
            "stop_lat": ["-27.4705", "-27.4950", "-27.3842"],
            "stop_lon": ["153.0260", "153.0130", "153.1175"],
            "location_type": ["1", "0", "0"],
        }
    )


@pytest.fixture
def sample_stop_times():
    """Small sample of raw Bronze GTFS stop times."""
    return pd.DataFrame(
        {
            "trip_id": ["T1", "T1", "T2", "T2", "T3"],
            "arrival_time": [
                "08:00:00",
                "08:15:00",
                "25:00:00",
                "25:20:00",
                "09:00:00",
            ],
            "departure_time": [
                "08:00:00",
                "08:16:00",
                "25:00:00",
                "25:21:00",
                "09:00:00",
            ],
            "stop_id": ["ST1", "ST2", "ST1", "ST2", "ST3"],
            "stop_sequence": ["1", "2", "1", "2", "1"],
            "pickup_type": ["0", "0", "0", "0", "0"],
            "drop_off_type": ["0", "0", "0", "0", "0"],
            "timepoint": ["1", "1", "1", "1", "1"],
        }
    )
