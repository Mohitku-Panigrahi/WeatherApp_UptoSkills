import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_healthcheck():
    res = client.get("/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "online"
    assert "METEO INTELLIGENCE" in data["system"]

def test_locations_saved():
    res = client.get("/api/v1/locations/saved")
    assert res.status_code == 200
    cities = res.json()
    assert len(cities) >= 1
    assert any(c["name"] == "New York" for c in cities)

def test_layers_config():
    res = client.get("/api/v1/layers/config")
    assert res.status_code == 200
    data = res.json()
    assert "layers" in data
    assert any(l["id"] == "wind" for l in data["layers"])

def test_alert_configs():
    res = client.get("/api/v1/alerts/configs")
    assert res.status_code == 200
    configs = res.json()
    assert len(configs) >= 4

def test_assistant_query():
    payload = {
        "query": "Will it rain tomorrow?",
        "city_name": "New York",
        "latitude": 40.7128,
        "longitude": -74.0060
    }
    res = client.post("/api/v1/assistant/query", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "answer" in data
    assert len(data["grounded_facts"]) > 0
