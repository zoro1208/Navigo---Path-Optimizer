from pydantic import BaseModel, Field


class RouteRequest(BaseModel):

    start_latitude: float = Field(ge=-90, le=90)
    start_longitude: float = Field(ge=-180, le=180)

    end_latitude: float = Field(ge=-90, le=90)
    end_longitude: float = Field(ge=-180, le=180)


class GraphRouteRequest(BaseModel):

    start: str = Field(min_length=1)
    destination: str = Field(min_length=1)