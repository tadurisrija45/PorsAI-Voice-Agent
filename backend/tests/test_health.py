def test_health_endpoint(client):
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["timezone"] == "Asia/Kolkata"
    assert data["salon"]["name"] == "Sunrise Salon"
    assert data["salon"]["sunday"] == "Closed"

def test_ping_endpoint(client):
    response = client.get("/api/v1/ping")
    assert response.status_code == 200
    assert response.json() == {"message": "pong"}
