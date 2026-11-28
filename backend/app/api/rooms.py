from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
from datetime import date, time
from app.database import Database
from app.services.request_parser import RequestParser, SearchCriteria
from app.services.room_recommender import RoomRecommender
from app.config import DATA_DIR
from app.services.ollama_provider import OllamaProvider

router = APIRouter(prefix="/api/rooms", tags=["rooms"])
db = Database()
llm = OllamaProvider()
parser = RequestParser(ollama_provider=llm)
recommender = RoomRecommender()


class Room(BaseModel):
    room_id: str
    room_name: str
    capacity: int
    room_type: str
    building: str
    equipment: List[str]
    active: bool


class SearchRequest(BaseModel):
    date: str
    start_time: str
    end_time: str
    student_count: int
    required_equipment: List[str] = []
    preferred_room_type: Optional[str] = None


class AIParseRequest(BaseModel):
    text: str


class AIParseResponse(BaseModel):
    extracted: dict
    ready: bool


@router.get("/")
def list_rooms(
    query: str = "",
    capacity: Optional[int] = None,
    equipment: str = "",
    building: str = "",
    date: str = "",
    start_time: str = "",
    end_time: str = "",
    preferred_room_type: str = "",
):
    from datetime import date as date_cls, time as time_cls

    rooms = db.get_all_rooms()

    # Apply filters
    if query:
        query_lower = query.lower()
        rooms = [r for r in rooms if query_lower in r["room_name"].lower() or query_lower in r["building"].lower()]

    if capacity:
        rooms = [r for r in rooms if r["capacity"] >= capacity]

    if equipment:
        req_equip = set(equipment.split(","))
        rooms = [r for r in rooms if req_equip.issubset(set(r["equipment"]))]

    if building:
        rooms = [r for r in rooms if r["building"] == building]

    if preferred_room_type:
        rooms = [r for r in rooms if r["room_type"] == preferred_room_type]

    # Availability filter if date/time provided
    if date and start_time and end_time:
        try:
            session_date = date_cls.fromisoformat(date)
            start_t = time_cls.fromisoformat(start_time)
            end_t = time_cls.fromisoformat(end_time)
            available = db.search_available_rooms(
                session_date=session_date,
                start_time=start_t,
                end_time=end_t,
                min_capacity=capacity or 0,
                required_equipment=equipment.split(",") if equipment else [],
                preferred_room_type=preferred_room_type or None,
            )
            # Filter to only rooms that are available
            available_ids = {r["room_id"] for r in available}
            rooms = [r for r in rooms if r["room_id"] in available_ids]
        except ValueError:
            pass  # Invalid date/time format, skip availability filter

    return {"rooms": rooms, "total": len(rooms)}


class SearchResponse(BaseModel):
    rooms: List[dict]
    total: int


@router.get("/buildings")
def get_buildings():
    buildings = set(r["building"] for r in db.get_all_rooms() if r.get("active"))
    return {"buildings": sorted(list(buildings))}


@router.get("/equipment")
def get_equipment():
    equipment = set()
    for room in db.get_all_rooms():
        if room.get("active"):
            equipment.update(room.get("equipment", []))
    return {"equipment": sorted(list(equipment))}


@router.post("/ai-parse")
def ai_parse(req: AIParseRequest):
    criteria = parser.parse(req.text)
    ready = bool(criteria.session_date and criteria.start_time and criteria.end_time and criteria.student_count)
    return {
        "extracted": criteria.to_dict(),
        "ready": ready,
    }


@router.post("/ai-search")
def ai_search(req: AIParseRequest):
    from datetime import date, time
    try:
        criteria = parser.parse(req.text)
        if not criteria.session_date:
            raise HTTPException(status_code=400, detail="Could not resolve date")

        # Map parser room types to DB room types ("lecture" → "amphitheatre")
        room_type_map = {"lecture": "amphitheatre", "classroom": "classroom", "lab": "lab"}
        mapped_room_type = room_type_map.get(criteria.room_type, criteria.room_type)

        available = db.search_available_rooms(
            session_date=criteria.session_date,
            start_time=criteria.start_time or time(9, 0),
            end_time=criteria.end_time or time(17, 0),
            min_capacity=criteria.student_count or 0,
            required_equipment=criteria.required_equipment,
            preferred_room_type=mapped_room_type,
        )
        ranked = recommender.recommend(
            available_rooms=available,
            student_count=criteria.student_count or 0,
            required_equipment=criteria.required_equipment,
            preferred_room_type=mapped_room_type,
            session_date=criteria.session_date,
            start_time=criteria.start_time or time(9, 0),
            end_time=criteria.end_time or time(17, 0),
            database=db,
        )

        results = []
        for item in ranked[:5]:
            room = item["room"]
            results.append({
                "room_id": room["room_id"],
                "room_name": room["room_name"],
                "capacity": room["capacity"],
                "room_type": room["room_type"],
                "building": room["building"],
                "equipment": room["equipment"],
            })

        return {
            "criteria": criteria.to_dict(),
            "available_rooms": results,
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"[ERROR] AI search failed: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/sessions")
def list_official_sessions():
    """List all official sessions from the university timetable."""
    sessions = db.get_all_official_sessions()
    return {"sessions": sessions}


@router.get("/sessions/available")
def list_available_sessions():
    """List all available sessions (for AI search)"""
    sessions = db.get_all_official_sessions()
    available = []
    for s in sessions:
        if s.status == "confirmed":
            available.append(s)
    return {"sessions": available}


@router.post("/search")
def search_rooms(req: SearchRequest):
    from datetime import date, time
    session_date = date.fromisoformat(req.date)
    start_time = time.fromisoformat(req.start_time)
    end_time = time.fromisoformat(req.end_time)

    available = db.search_available_rooms(
        session_date=session_date,
        start_time=start_time,
        end_time=end_time,
        min_capacity=req.student_count,
        required_equipment=req.required_equipment,
        preferred_room_type=req.preferred_room_type,
    )

    ranked = recommender.recommend(
        available_rooms=available,
        student_count=req.student_count,
        required_equipment=req.required_equipment,
        preferred_room_type=req.preferred_room_type,
        session_date=session_date,
        start_time=start_time,
        end_time=end_time,
        database=db,
    )

    results = []
    for item in ranked[:5]:
        room = item["room"]
        results.append({
            "room_id": room["room_id"],
            "room_name": room["room_name"],
            "capacity": room["capacity"],
            "room_type": room["room_type"],
            "building": room["building"],
            "equipment": room["equipment"],
            "score": item["score"],
            "reasons": item["reasons"],
        })

    return {"available_rooms": results}