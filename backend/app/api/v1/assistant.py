from fastapi import APIRouter
from app.schemas.schemas import AssistantQueryRequest, AssistantResponseOut
from app.services.assistant import weather_assistant

router = APIRouter()

@router.post("/query", response_model=AssistantResponseOut)
async def query_assistant(req: AssistantQueryRequest):
    res = await weather_assistant.process_query(
        query=req.query,
        city_name=req.city_name,
        latitude=req.latitude,
        longitude=req.longitude,
        context_data=req.context_data
    )
    return res
