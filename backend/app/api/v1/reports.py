from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from pathlib import Path
import os
from typing import List
from app.database.session import get_db
from app.models.models import GeneratedReport
from app.schemas.schemas import ReportGenerateRequest, ReportOut
from app.reports.generator import report_generator
from app.core.config import settings

router = APIRouter()

@router.post("/generate", response_model=ReportOut)
async def generate_report(req: ReportGenerateRequest, db: Session = Depends(get_db)):
    try:
        report_data = await report_generator.generate_report(
            city_name=req.city_name,
            latitude=req.latitude,
            longitude=req.longitude,
            report_type=req.report_type,
            start_date=req.start_date,
            end_date=req.end_date,
            export_format=req.export_format,
            notes=req.notes
        )

        db_report = GeneratedReport(
            title=report_data["title"],
            report_type=req.report_type,
            city_name=req.city_name,
            start_date=req.start_date,
            end_date=req.end_date,
            export_format=req.export_format.lower(),
            filename=report_data["filename"],
            file_path=report_data["file_path"],
            file_size_bytes=report_data["file_size_bytes"]
        )
        db.add(db_report)
        db.commit()
        db.refresh(db_report)

        return ReportOut(
            id=db_report.id,
            title=db_report.title,
            report_type=db_report.report_type,
            city_name=db_report.city_name,
            start_date=db_report.start_date,
            end_date=db_report.end_date,
            export_format=db_report.export_format,
            filename=db_report.filename,
            download_url=report_data["download_url"],
            file_size_bytes=db_report.file_size_bytes,
            created_at=db_report.created_at
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate report: {str(e)}")

@router.get("/download/{filename}")
def download_report(filename: str):
    # Sanitize filename
    safe_name = os.path.basename(filename)
    file_path = settings.REPORTS_DIR / safe_name
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Requested report file not found on server")

    media_types = {
        ".pdf": "application/pdf",
        ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ".csv": "text/csv"
    }
    ext = file_path.suffix.lower()
    media_type = media_types.get(ext, "application/octet-stream")

    return FileResponse(
        path=file_path,
        media_type=media_type,
        filename=safe_name
    )

@router.get("/list", response_model=List[ReportOut])
def list_reports(db: Session = Depends(get_db)):
    reports = db.query(GeneratedReport).order_by(GeneratedReport.created_at.desc()).limit(20).all()
    results = []
    for r in reports:
        results.append(ReportOut(
            id=r.id,
            title=r.title,
            report_type=r.report_type,
            city_name=r.city_name,
            start_date=r.start_date,
            end_date=r.end_date,
            export_format=r.export_format,
            filename=r.filename,
            download_url=f"/api/v1/reports/download/{r.filename}",
            file_size_bytes=r.file_size_bytes,
            created_at=r.created_at
        ))
    return results
