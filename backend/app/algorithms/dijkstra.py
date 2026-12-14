import heapq


def dijkstra(graph, start):

    # Validate starting location
    if start not in graph:
        raise ValueError("Starting location does not exist")

    # Validate graph connections and weights
    for node, neighbors in graph.items():

        for neighbor, weight in neighbors.items():

            if neighbor not in graph:
                raise ValueError(f"Unknown node: {neighbor}")

            if weight < 0:
                raise ValueError("Negative weights are not allowed")

    # Initialize distances
    distances = {
        node: float("inf")
        for node in graph
    }

    distances[start] = 0

    # Track previous locations
    previous = {
        node: None
        for node in graph
    }

    # Initialize priority queue
    priority_queue = [(0, start)]

    # Process locations
    while priority_queue:

        current_distance, current = heapq.heappop(
            priority_queue
        )

        # Ignore outdated entries
        if current_distance > distances[current]:
            continue

        # Check neighbouring locations
        for neighbor, weight in graph[current].items():

            new_distance = current_distance + weight

            # Found a shorter route
            if new_distance < distances[neighbor]:

                distances[neighbor] = new_distance

                previous[neighbor] = current

                heapq.heappush(
                    priority_queue,
                    (new_distance, neighbor)
                )

    return distances, previous


def reconstruct_path(previous, start, destination):

    if start not in previous or destination not in previous:
        raise ValueError("Unknown location")

    path = []
    current = destination

    while current is not None:

        path.append(current)

        if current == start:
            break

        current = previous[current]

    if not path or path[-1] != start:
        return None

    path.reverse()

    return path