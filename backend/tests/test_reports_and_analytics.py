import pytest
from fastapi.testclient import TestClient
from app.main import app
import os

client = TestClient(app)

def test_monthly_climate():
    res = client.get("/api/v1/climate/monthly?city_name=London&latitude=51.5074&longitude=-0.1278&year=2025&month=5")
    assert res.status_code == 200
    data = res.json()
    assert "avg_temperature" in data
    assert "temp_anomaly" in data
    assert "baseline_avg_temp" in data
    assert len(data["insights"]) > 0

def test_climate_fingerprint():
    res = client.get("/api/v1/climate/fingerprint?city_name=London&latitude=51.5074&longitude=-0.1278")
    assert res.status_code == 200
    data = res.json()
    assert "radar_scores" in data
    assert "annual_avg_temp" in data
    assert len(data["monthly_profiles"]) == 12

def test_compare_cities():
    payload = {
        "locations": [
            {"name": "New York", "latitude": 40.7128, "longitude": -74.0060},
            {"name": "Tokyo", "latitude": 35.6762, "longitude": 139.6503}
        ]
    }
    res = client.post("/api/v1/compare/cities", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert len(data["cities"]) == 2
    assert "deltas" in data

def test_generate_csv_report():
    payload = {
        "city_name": "New York",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "report_type": "weekly",
        "start_date": "2025-05-01",
        "end_date": "2025-05-07",
        "export_format": "csv"
    }
    res = client.post("/api/v1/reports/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["export_format"] == "csv"
    assert data["filename"].endswith(".csv")

def test_generate_pdf_report():
    payload = {
        "city_name": "New York",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "report_type": "monthly",
        "start_date": "2025-05-01",
        "end_date": "2025-05-15",
        "export_format": "pdf",
        "notes": "Verified operational dataset"
    }
    res = client.post("/api/v1/reports/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["export_format"] == "pdf"
    assert data["filename"].endswith(".pdf")
    
    # Test downloading the PDF
    dl_res = client.get(f"/api/v1/reports/download/{data['filename']}")
    assert dl_res.status_code == 200
    assert len(dl_res.content) > 1000

def test_generate_excel_report():
    payload = {
        "city_name": "New York",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "report_type": "monthly",
        "start_date": "2025-05-01",
        "end_date": "2025-05-15",
        "export_format": "excel"
    }
    res = client.post("/api/v1/reports/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["filename"].endswith(".xlsx")
    
    # Test downloading the Excel file
    dl_res = client.get(f"/api/v1/reports/download/{data['filename']}")
    assert dl_res.status_code == 200
    assert len(dl_res.content) > 1000
