"""Sign-up must require a genuine Supabase email verification (Supabase is mocked here).

Run from the backend folder:   pip install pytest   then   python -m pytest -q
"""
import httpx
import pytest
from fastapi.testclient import TestClient

from app.config import settings
from app.main import app
from app.services import email_verification_service as svc


class FakeResponse:
    def __init__(self, status_code=200, payload=None):
        self.status_code = status_code
        self._payload = payload if payload is not None else {}

    def json(self):
        return self._payload


@pytest.fixture(scope="module")
def client():
    return TestClient(app)  # the temp database is created and seeded once by conftest.py


@pytest.fixture(autouse=True)
def enforce_verification(monkeypatch):
    monkeypatch.setattr(settings, "REQUIRE_EMAIL_VERIFICATION", True)


def body(email, **extra):
    data = {"name": "Test User", "email": email, "password": "password123", "role": "buyer"}
    data.update(extra)
    return data


def fake_supabase(monkeypatch, response=None, error=None):
    def fake_get(url, headers=None, timeout=None):
        assert url.endswith("/auth/v1/user")
        assert headers["Authorization"] == "Bearer good-token"
        if error:
            raise error
        return response

    monkeypatch.setattr(svc.httpx, "get", fake_get)


def test_register_without_verification_is_rejected(client):
    # This used to return 201: the OTP step was only enforced in the browser.
    r = client.post("/api/auth/register", json=body("nobody@example.com"))
    assert r.status_code == 400
    assert "verify" in r.json()["detail"].lower()


def test_register_with_valid_verification_succeeds(client, monkeypatch):
    fake_supabase(monkeypatch, FakeResponse(200, {"email": "Owner@Example.com", "email_confirmed_at": "2026-12-02T00:00:00Z"}))
    r = client.post("/api/auth/register", json=body("owner@example.com", email_verification_token="good-token"))
    assert r.status_code == 201
    assert r.json()["user"]["email"] == "owner@example.com"


def test_token_for_a_different_email_is_rejected(client, monkeypatch):
    fake_supabase(monkeypatch, FakeResponse(200, {"email": "mine@example.com", "email_confirmed_at": "2026-12-02T00:00:00Z"}))
    r = client.post("/api/auth/register", json=body("victim@example.com", email_verification_token="good-token"))
    assert r.status_code == 400


def test_unconfirmed_email_is_rejected(client, monkeypatch):
    fake_supabase(monkeypatch, FakeResponse(200, {"email": "new@example.com", "email_confirmed_at": None}))
    r = client.post("/api/auth/register", json=body("new@example.com", email_verification_token="good-token"))
    assert r.status_code == 400


def test_expired_or_forged_token_is_rejected(client, monkeypatch):
    fake_supabase(monkeypatch, FakeResponse(401, {"msg": "invalid JWT"}))
    r = client.post("/api/auth/register", json=body("late@example.com", email_verification_token="good-token"))
    assert r.status_code == 400


def test_supabase_outage_returns_503_not_a_false_success(client, monkeypatch):
    fake_supabase(monkeypatch, error=httpx.ConnectError("down"))
    r = client.post("/api/auth/register", json=body("outage@example.com", email_verification_token="good-token"))
    assert r.status_code == 503


def test_duplicate_email_still_gets_409_after_verification(client, monkeypatch):
    fake_supabase(monkeypatch, FakeResponse(200, {"email": "dupe@example.com", "email_confirmed_at": "x"}))
    first = client.post("/api/auth/register", json=body("dupe@example.com", email_verification_token="good-token"))
    again = client.post("/api/auth/register", json=body("dupe@example.com", email_verification_token="good-token"))
    assert first.status_code == 201
    assert again.status_code == 409


def test_unverified_caller_cannot_probe_which_emails_exist(client, monkeypatch):
    fake_supabase(monkeypatch, FakeResponse(200, {"email": "dupe@example.com", "email_confirmed_at": "x"}))
    r = client.post("/api/auth/register", json=body("dupe@example.com"))  # no token
    assert r.status_code == 400  # not 409


def test_flag_off_allows_local_dev_without_supabase(client, monkeypatch):
    monkeypatch.setattr(settings, "REQUIRE_EMAIL_VERIFICATION", False)
    r = client.post("/api/auth/register", json=body("localdev@example.com"))
    assert r.status_code == 201
