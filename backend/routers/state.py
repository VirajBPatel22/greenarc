"""layout · pipes · plan · workspace. Block 1–2 (Neel). docs/BACKEND.md § 5."""
from __future__ import annotations

from fastapi import APIRouter

router = APIRouter(tags=["state"])

# Block 1:  GET/PUT /facilities/{fid}/layout · GET/PUT /facilities/{fid}/pipes
# Block 2:  GET/PUT /facilities/{fid}/plan
#           GET/PUT /workspace/profile · /workspace/employees · /workspace/notify
