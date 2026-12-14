from fastapi import APIRouter, HTTPException
from fastapi import APIRouter, HTTPException

from app.schemas.route import (
    RouteRequest,
    GraphRouteRequest
)

from app.services.route_service import (
    create_route_preview,
    find_shortest_route
)
from app.schemas.route import RouteRequest
from app.services.route_service import create_route_preview


router = APIRouter(
    prefix="/routes",
    tags=["Routes"]
)


@router.post("/preview")
def preview_route(request: RouteRequest):

    if (
        request.start_latitude == request.end_latitude
        and
        request.start_longitude == request.end_longitude
    ):
        raise HTTPException(
            status_code=400,
            detail="Starting point and destination cannot be the same"
        )

    return create_route_preview(request)

@router.post("/find")
def find_route(request: GraphRouteRequest):

    result = find_shortest_route(
        request.start,
        request.destination
    )

    if result is None:
        raise HTTPException(
            status_code=404,
            detail="No route found or invalid location"
        )

    return result