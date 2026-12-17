import osmnx as ox
import networkx as nx

from app.services.osm_service import convert_to_adjacency
from app.algorithms.dijkstra import (
    dijkstra,
    reconstruct_path
)
# Enable caching and console logs
ox.settings.use_cache = True
ox.settings.log_console = True

# Centre point between our example locations
center_point = (18.52405, 73.8579)

# Download road network
G = ox.graph.graph_from_point(
    center_point=center_point,
    dist=4500,
    dist_type="bbox",
    network_type="drive",
    simplify=True
)

# Find nearest road node to starting coordinates
origin = ox.distance.nearest_nodes(
    G,
    X=73.8743,  # Longitude
    Y=18.5285   # Latitude
)

# Find nearest road node to destination coordinates
destination = ox.distance.nearest_nodes(
    G,
    X=73.8415,
    Y=18.5196
)



print("Origin node:", origin)
print("Destination node:", destination)

print("Road network downloaded successfully!")

print("Number of nodes:", G.number_of_nodes())

print("Number of edges:", G.number_of_edges())

print("Graph type:", type(G))

print("Is NetworkX graph:", isinstance(G, nx.MultiDiGraph))

# Convert OSMnx graph into our adjacency structure

road_graph = convert_to_adjacency(G)


# Run our own Dijkstra implementation

distances, previous = dijkstra(
    road_graph,
    origin
)


# Reconstruct shortest route

path = reconstruct_path(
    previous,
    origin,
    destination
)


if path is None:

    print("No route found")

else:

    print("Route found!")

    print("Number of road nodes:", len(path))

    print(
        "Total distance:",
        round(distances[destination] / 1000, 2),
        "km"
    )

    print("First few nodes:", path[:5])