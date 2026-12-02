"""Gives the whole test suite its own throw-away, freshly seeded database.

Without this, tests would read/write your real local database (digi_karigari.db), and
on a fresh checkout there is no database at all. This file runs before any test module
imports the app, so the settings below are picked up.
"""
import os
import tempfile

_tmp = tempfile.mkdtemp(prefix="dk-tests-")
os.environ["DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["UPLOAD_DIR"] = os.path.join(_tmp, "uploads")  # keep generated seed images out of the repo
os.environ["AUTO_SEED"] = "true"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402


@pytest.fixture(scope="session", autouse=True)
def _app_started():
    from app.main import app

    with TestClient(app):  # runs app startup once: creates the tables and seeds the demo data
        yield
