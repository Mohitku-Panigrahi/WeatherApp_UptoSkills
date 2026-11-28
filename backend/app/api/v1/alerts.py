from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.database.session import get_db
from app.models.models import WeatherAlertConfig, UserAlert
from app.schemas.schemas import AlertConfigOut, AlertConfigCreate, UserAlertOut
from app.services.alerts import alert_service

router = APIRouter()

@router.get("", response_model=List[UserAlertOut])
def get_alerts(db: Session = Depends(get_db)):
    alerts = db.query(UserAlert).order_by(UserAlert.created_at.desc()).limit(30).all()
    return alerts

@router.post("/{alert_id}/read")
def mark_alert_read(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(UserAlert).filter(UserAlert.id == alert_id).first()
    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")
    alert.is_read = True
    db.commit()
    return {"message": "Alert marked as read"}

@router.post("/read-all")
def mark_all_alerts_read(db: Session = Depends(get_db)):
    db.query(UserAlert).filter(UserAlert.is_read == False).update({UserAlert.is_read: True})
    db.commit()
    return {"message": "All alerts marked as read"}

@router.get("/configs", response_model=List[AlertConfigOut])
def get_alert_configs(db: Session = Depends(get_db)):
    alert_service.initialize_default_configs(db)
    configs = db.query(WeatherAlertConfig).all()
    return configs

@router.put("/configs/{config_id}")
def update_alert_config(config_id: int, payload: Dict[str, Any] = Body(...), db: Session = Depends(get_db)):
    cfg = db.query(WeatherAlertConfig).filter(WeatherAlertConfig.id == config_id).first()
    if not cfg:
        raise HTTPException(status_code=404, detail="Alert configuration not found")
    
    if "threshold" in payload:
        cfg.threshold = float(payload["threshold"])
    if "enabled" in payload:
        cfg.enabled = bool(payload["enabled"])
    if "severity" in payload:
        cfg.severity = str(payload["severity"])

    db.commit()
    db.refresh(cfg)
    return cfg
