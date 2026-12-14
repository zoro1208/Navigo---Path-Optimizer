from graph import graph

from dijkstra import (
    dijkstra,
    reconstruct_path
)


start = "A"
destination = "E"


distances, previous = dijkstra(graph, start)

path = reconstruct_path(
    previous,
    start,
    destination
)


if path is None:
    print("No route found")

else:

    print("Shortest path:", " -> ".join(path))

    print("Total distance:", distances[destination])