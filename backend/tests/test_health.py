from __future__ import annotations

import sqlite3


def test_health_reports_an_empty_database(client):
    r = client.get("/api/v1/health")
    assert r.status_code == 200
    body = r.json()
    assert body["ok"] is True
    assert body["snapshots"] == 0
    assert body["dbPath"].endswith("test.db")


def test_schema_is_applied_and_idempotent(client):
    from backend import config, db
    con = sqlite3.connect(config.DB_PATH)
    names = {r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    expected = {
        "facility", "node", "stream", "billing_period", "assessment",
        "layout", "pipe", "plan_task", "employee", "profile", "notify_prefs",
    }
    assert expected <= names
    assert con.execute("PRAGMA journal_mode").fetchone()[0] == "wal"
    db.apply_schema(db.connect(config.DB_PATH))   # second application is a no-op
