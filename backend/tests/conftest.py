from __future__ import annotations

import os
from pathlib import Path

import pytest

import backend  # noqa: F401  — puts engine/ on sys.path


@pytest.fixture()
def client(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    """A TestClient over a fresh database file per test."""
    from fastapi.testclient import TestClient

    from backend import config
    monkeypatch.setattr(config, "DB_PATH", tmp_path / "test.db")
    os.environ["GREENARC_DB"] = str(tmp_path / "test.db")
    from backend.main import app
    with TestClient(app) as c:
        yield c
