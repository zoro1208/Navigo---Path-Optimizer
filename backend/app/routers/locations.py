from fastapi import APIRouter, HTTPException

from app.data.locations import locations

router = APIRouter(
    prefix="/locations",
    tags=["Locations"]
)


@router.get("")
def get_locations():
    return locations


@router.get("/search")
def search_location(name: str):

    result = []

    for location in locations:
        if name.lower() in location["name"].lower():
            result.append(location)

    return result


@router.get("/{location_id}")
def get_location(location_id: int):

    for location in locations:
        if location["id"] == location_id:
            return location

    raise HTTPException(
        status_code=404,
        detail="Location not found"
    )