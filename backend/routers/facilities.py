"""Facility · nodes · streams · billing. Block 1–2 (Krushna). docs/BACKEND.md § 5.

Request bodies are `domain.schema` classes — there is no second schema.
Every write ends with recompute + publish (see § 4); a router is a signature,
one repo call, one use-case call, and a return.
"""
from __future__ import annotations

from fastapi import APIRouter

router = APIRouter(tags=["facilities"])

# Block 1:  GET  /facilities · GET /facilities/{fid}
# Block 2:  PUT  /facilities/{fid}
#           POST /facilities/{fid}/nodes · PUT/DELETE /facilities/{fid}/nodes/{nid}
#           POST/PUT/DELETE /facilities/{fid}/streams[/{sid}]
#           POST /facilities/{fid}/billing · PUT /facilities/{fid}/billing/{label}
