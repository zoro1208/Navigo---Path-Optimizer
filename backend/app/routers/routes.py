
from fastapi import APIRouter, HTTPException

from app.schemas.route import RouteRequest
from app.services.route_service import create_route_preview
from app.services.osm_service import find_road_route


router = APIRouter(
    prefix="/routes",
    tags=["Routes"]
)


@router.post("/preview")
def preview_route(request: RouteRequest):

    if (
        request.start_latitude == request.end_latitude
        and request.start_longitude == request.end_longitude
    ):
        raise HTTPException(
            status_code=400,
            detail="Starting point and destination cannot be the same"
        )

    return create_route_preview(request)


@router.post("/find")
def find_route(request: RouteRequest):

    if (
        request.start_latitude == request.end_latitude
        and request.start_longitude == request.end_longitude
    ):
        raise HTTPException(
            status_code=400,
            detail="Starting point and destination cannot be the same"
        )

    result = find_road_route(
        start_latitude=request.start_latitude,
        start_longitude=request.start_longitude,
        destination_latitude=request.end_latitude,
        destination_longitude=request.end_longitude
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="No road route found between these locations"
        )

    return {
        "message": "Route found successfully",
        "route": result
    }
