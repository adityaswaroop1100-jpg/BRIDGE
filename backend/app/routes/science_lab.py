"""Visual Science Lab API routes (V1 Framework: VisualSpec, validator, grounded explainer, computed ref)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.config import get_settings
from app.db import get_db
from app.engine.visual_spec import (
    VisualSpec,
    compute_v1_reference_balance,
    explain_visual_question,
    validate_visual_spec,
)
from app.models import VisualSpecRecord

router = APIRouter(prefix="/api/science-lab", tags=["visual-science-lab"])


class VisualExplainRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    lang: str = "en"


class VisualComputeRequest(BaseModel):
    params: dict[str, float] = Field(default_factory=dict)


@router.get("/visuals")
def list_visuals(
    include_drafts: bool = Query(default=False),
    db: Session = Depends(get_db),
):
    settings = get_settings()
    q = db.query(VisualSpecRecord)
    if not (include_drafts or settings.demo_mode):
        q = q.filter(VisualSpecRecord.status == "live")
    rows = q.order_by(VisualSpecRecord.chapter_code.asc(), VisualSpecRecord.id.asc()).all()
    visuals: list[dict[str, Any]] = []
    for row in rows:
        spec = VisualSpec.model_validate_json(row.spec_json)
        visuals.append(spec.model_dump())
    return {
        "count": len(visuals),
        "visuals": visuals,
    }


@router.get("/visuals/{visual_id}")
def get_visual(visual_id: str, db: Session = Depends(get_db)):
    row = db.query(VisualSpecRecord).filter(VisualSpecRecord.id == visual_id).first()
    if row is None:
        raise HTTPException(status_code=404, detail=f"Visual '{visual_id}' not found.")
    settings = get_settings()
    if not settings.demo_mode and row.status != "live":
        raise HTTPException(status_code=404, detail=f"Visual '{visual_id}' is not live yet.")
    return VisualSpec.model_validate_json(row.spec_json).model_dump()


@router.post("/visuals/validate")
def validate_visual_payload(spec: VisualSpec):
    errors = validate_visual_spec(spec)
    return {
        "valid": len(errors) == 0,
        "errors": errors,
    }


@router.post("/visuals/{visual_id}/explain")
def explain_visual(visual_id: str, payload: VisualExplainRequest, db: Session = Depends(get_db)):
    row = db.query(VisualSpecRecord).filter(VisualSpecRecord.id == visual_id).first()
    if row is None:
        raise HTTPException(status_code=404, detail=f"Visual '{visual_id}' not found.")
    spec = VisualSpec.model_validate_json(row.spec_json)
    lang = "hi" if payload.lang == "hi" else "en"
    return explain_visual_question(spec, payload.question, lang=lang)


@router.post("/visuals/{visual_id}/compute")
def compute_visual_state(visual_id: str, payload: VisualComputeRequest, db: Session = Depends(get_db)):
    row = db.query(VisualSpecRecord).filter(VisualSpecRecord.id == visual_id).first()
    if row is None:
        raise HTTPException(status_code=404, detail=f"Visual '{visual_id}' not found.")
    spec = VisualSpec.model_validate_json(row.spec_json)
    if spec.id == "v1-beam-balance-ref":
        defaults = {p.id: p.default_value for p in spec.parameters}
        left_mass = float(payload.params.get("left_mass_g", defaults.get("left_mass_g", 40.0)))
        left_arm = float(payload.params.get("left_arm_cm", defaults.get("left_arm_cm", 15.0)))
        right_arm = float(payload.params.get("right_arm_cm", defaults.get("right_arm_cm", 20.0)))
        return {
            "visual_id": spec.id,
            "computed": compute_v1_reference_balance(left_mass, left_arm, right_arm),
        }
    return {"visual_id": spec.id, "computed": {}}
