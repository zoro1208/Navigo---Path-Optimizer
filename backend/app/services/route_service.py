from app.schemas.route import RouteRequest
from app.algorithms.graph import graph

from app.algorithms.dijkstra import (
    dijkstra,
    reconstruct_path
)

def create_route_preview(request: RouteRequest):

    return {
        "message": "Route request received successfully",

        "start": {
            "latitude": request.start_latitude,
            "longitude": request.start_longitude
        },

        "destination": {
            "latitude": request.end_latitude,
            "longitude": request.end_longitude
        }
    }

def find_shortest_route(start, destination):

    # Check whether both nodes exist
    if start not in graph or destination not in graph:
        return None

    # Run Dijkstra
    distances, previous = dijkstra(graph, start)

    # Reconstruct the path
    path = reconstruct_path(
        previous,
        start,
        destination
    )

    # Destination is unreachable
    if path is None:
        return None

    # Return route information
    return {
        "start": start,
        "destination": destination,
        "path": path,
        "total_distance": distances[destination],
        "unit": "km",
        "algorithm": "Dijkstra"
    }
