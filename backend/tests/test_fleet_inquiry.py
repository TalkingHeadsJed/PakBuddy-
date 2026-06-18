"""Backend tests for Pak Buddy /api/fleet-inquiry routes.

Targets the public preview URL (REACT_APP_BACKEND_URL) so we test what the
browser actually sees through the Kubernetes ingress.
"""
import os
import time
import uuid
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://vacuum-efficiency.preview.emergentagent.com").rstrip("/")
FLEET_URL = f"{BASE_URL}/api/fleet-inquiry"


@pytest.fixture(scope="session")
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# --- health check first ---
def test_api_root_reachable(client):
    r = client.get(f"{BASE_URL}/api/", timeout=15)
    assert r.status_code == 200, f"API root not reachable, got {r.status_code}: {r.text[:200]}"
    data = r.json()
    assert "message" in data


# --- POST: valid payload ---
def test_post_fleet_inquiry_valid(client):
    payload = {
        "name": "TEST_QA Bot",
        "email": f"TEST_qa_{uuid.uuid4().hex[:8]}@example.com",
        "company": "TEST_Acme Cleaning",
        "crews": "2-4 crews",
        "message": "TEST_Automated regression - please ignore",
    }
    r = client.post(FLEET_URL, json=payload, timeout=15)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text[:300]}"
    body = r.json()
    assert body["name"] == payload["name"]
    assert body["email"] == payload["email"]
    assert body["company"] == payload["company"]
    assert body["crews"] == payload["crews"]
    assert "id" in body and isinstance(body["id"], str) and len(body["id"]) > 10
    assert "created_at" in body


# --- POST: honeypot triggered (website populated) ---
# Expected behaviour: still returns 200 (silent drop) but NO DB row inserted.
def test_post_fleet_inquiry_honeypot(client):
    payload = {
        "name": "TEST_Spammer",
        "email": "TEST_spam@example.com",
        "company": "Spam Co",
        "crews": "10+ crews",
        "message": "TEST_should not persist",
        "website": "http://spammer.example.com",  # honeypot populated
    }
    r = client.post(FLEET_URL, json=payload, timeout=15)
    assert r.status_code == 200, f"Honeypot should silently 200, got {r.status_code}: {r.text[:200]}"
    body = r.json()
    # Returned shape matches a normal success (this is the silent-drop trick)
    assert body["name"] == payload["name"]


# --- POST: missing required fields ---
def test_post_fleet_inquiry_missing_name(client):
    r = client.post(FLEET_URL, json={"email": "TEST_only_email@example.com"}, timeout=15)
    assert r.status_code in (400, 422), f"Expected 4xx for missing name, got {r.status_code}"


def test_post_fleet_inquiry_missing_email(client):
    r = client.post(FLEET_URL, json={"name": "TEST_only_name"}, timeout=15)
    assert r.status_code in (400, 422), f"Expected 4xx for missing email, got {r.status_code}"


def test_post_fleet_inquiry_invalid_email(client):
    r = client.post(FLEET_URL, json={"name": "TEST_x", "email": "not-an-email"}, timeout=15)
    assert r.status_code in (400, 422), f"Expected 4xx for bad email, got {r.status_code}"


# --- GET /api/fleet-inquiry: admin-gated ---
def test_get_fleet_inquiry_no_token(client):
    r = client.get(FLEET_URL, timeout=15)
    # Per code: if ADMIN_TOKEN is empty in env -> 404. Otherwise 401 (no Bearer header).
    assert r.status_code in (401, 403, 404), f"Expected 401/403/404, got {r.status_code}"


def test_get_fleet_inquiry_wrong_token(client):
    r = client.get(FLEET_URL, headers={"Authorization": "Bearer not-the-real-token"}, timeout=15)
    assert r.status_code in (401, 403, 404), f"Expected 401/403/404, got {r.status_code}"


# --- Rate limiting (run LAST) ---
# Server config (defaults): FLEET_RATE_LIMIT_MAX=5 per 3600s window per IP.
# 8 rapid valid POSTs should yield at least one 429 (last 3 should be 429s
# if the limit is fresh; otherwise even sooner).
@pytest.mark.order(last=True)
def test_post_fleet_inquiry_rate_limit(client):
    statuses = []
    for i in range(8):
        payload = {
            "name": f"TEST_rl_{i}",
            "email": f"TEST_rl_{i}_{uuid.uuid4().hex[:6]}@example.com",
        }
        r = client.post(FLEET_URL, json=payload, timeout=15)
        statuses.append(r.status_code)
        time.sleep(0.1)
    print("RL statuses:", statuses)
    assert 429 in statuses, f"Expected at least one 429 in {statuses}"
