import osmnx as ox
from app.algorithms.dijkstra import dijkstra, reconstruct_path

def convert_to_adjacency(osm_graph):

    adjacency = {
        node: {}
        for node in osm_graph.nodes
    }

    # Iterate through each node
    for source, neighbors in osm_graph.adj.items():

        # Iterate through connected nodes
        for destination, parallel_edges in neighbors.items():

            # Get the lengths of parallel roads
            lengths = [
                edge_data["length"]
                for edge_data in parallel_edges.values()
                if "length" in edge_data
            ]

            if lengths:

                # Keep the shortest parallel edge
                adjacency[source][destination] = min(lengths)

    return adjacency



# Store the road network in memory
ROAD_GRAPH = None
ROAD_ADJACENCY = None


def load_road_network():

    global ROAD_GRAPH, ROAD_ADJACENCY

    print("Loading Pune road network...")

    ox.settings.use_cache = True
    ox.settings.log_console = True

    # Download road network
    ROAD_GRAPH = ox.graph.graph_from_point(
        center_point=(18.52405, 73.8579),
        dist=4500,
        dist_type="bbox",
        network_type="drive",
        simplify=True
    )

    # Convert NetworkX graph into our adjacency dictionary
    ROAD_ADJACENCY = convert_to_adjacency(ROAD_GRAPH)

    print("Road network loaded successfully!")

    print("Total nodes:", ROAD_GRAPH.number_of_nodes())
    print("Total edges:", ROAD_GRAPH.number_of_edges())

    return ROAD_GRAPH, ROAD_ADJACENCY

def find_road_route(
    start_latitude,
    start_longitude,
    destination_latitude,
    destination_longitude
):
    # Check whether the road network is loaded
    if ROAD_GRAPH is None or ROAD_ADJACENCY is None:
        raise RuntimeError("Road network has not been loaded")

    # Find nearest road nodes
    origin = ox.distance.nearest_nodes(
        ROAD_GRAPH,
        X=start_longitude,
        Y=start_latitude
    )

    destination = ox.distance.nearest_nodes(
        ROAD_GRAPH,
        X=destination_longitude,
        Y=destination_latitude
    )

    # Run Dijkstra
    distances, previous = dijkstra(ROAD_ADJACENCY, origin)

    # Reconstruct shortest path
    path = reconstruct_path(previous, origin, destination)

    if path is None:
        return None

    # Get geographical coordinates of each road node
    coordinates = []

    for node in path:
        latitude = ROAD_GRAPH.nodes[node]["y"]
        longitude = ROAD_GRAPH.nodes[node]["x"]

        coordinates.append([latitude, longitude])

    # Calculate total distance
    total_distance = distances[destination]

    return {
        "distance_meters": round(total_distance, 2),
        "distance_km": round(total_distance / 1000, 2),
        "number_of_nodes": len(path),
        "coordinates": coordinates
    }