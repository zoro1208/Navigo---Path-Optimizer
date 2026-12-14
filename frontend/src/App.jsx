import { useEffect, useState } from "react";
import api from "./services/api";

function App() {

    const [graphStart, setGraphStart] = useState("A");

const [graphDestination, setGraphDestination] = useState("E");

const [shortestRoute, setShortestRoute] = useState(null);

const [graphError, setGraphError] = useState("");

    const [locations, setLocations] = useState([]);

    const [startId, setStartId] = useState("");
    const [endId, setEndId] = useState("");

    const [routeData, setRouteData] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {

        const fetchLocations = async () => {

            try {
                const response = await api.get("/locations");

                setLocations(response.data);

            } catch (error) {
                setError("Unable to fetch locations");
            }

        };

        fetchLocations();

    }, []);

    const handleFindRoute = async () => {

        const start = locations.find(
            (location) => location.id === Number(startId)
        );

        const destination = locations.find(
            (location) => location.id === Number(endId)
        );

        if (!start || !destination) {
            setError("Please select both locations");
            return;
        }

        try {

            setError("");
            setRouteData(null);

            const response = await api.post("/routes/preview", {

                start_latitude: start.latitude,
                start_longitude: start.longitude,

                end_latitude: destination.latitude,
                end_longitude: destination.longitude

            });

            setRouteData(response.data);

        } catch (error) {
            setError("Unable to process route request");
        }

    };

    const handleCalculateShortestRoute = async () => {

    try {

        setGraphError("");
        setShortestRoute(null);

        const response = await api.post("/routes/find", {
            start: graphStart,
            destination: graphDestination
        });

        setShortestRoute(response.data);

    } catch (error) {

        setGraphError(
            error.response?.data?.detail ||
            "Unable to calculate route"
        );

    }

};

    return (
        <div>

            <h1>Navigo</h1>

            <h2>Select Locations</h2>

            <label>Starting Point</label>

            <select
                value={startId}
                onChange={(e) => setStartId(e.target.value)}
            >
                <option value="">Select starting point</option>

                {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                        {location.name}
                    </option>
                ))}

            </select>

            <br /><br />

            <label>Destination</label>

            <select
                value={endId}
                onChange={(e) => setEndId(e.target.value)}
            >
                <option value="">Select destination</option>

                {locations.map((location) => (
                    <option key={location.id} value={location.id}>
                        {location.name}
                    </option>
                ))}

            </select>

            <br /><br />

            <button onClick={handleFindRoute}>
                Find Route
            </button>

            {error && <p>{error}</p>}

            {routeData && (
                <div>
                    <h3>{routeData.message}</h3>

                    <p>
                        Starting Latitude:
                        {routeData.start.latitude}
                    </p>

                    <p>
                        Destination Latitude:
                        {routeData.destination.latitude}
                    </p>
                </div>
            )}

            <hr />

<h2>Shortest Path Finder (Graph Demo)</h2>

<label>Starting Node</label>

<select
    value={graphStart}
    onChange={(e) => setGraphStart(e.target.value)}
>
    {["A", "B", "C", "D", "E"].map((node) => (
        <option key={node} value={node}>
            {node}
        </option>
    ))}
</select>

<br /><br />

<label>Destination Node</label>

<select
    value={graphDestination}
    onChange={(e) => setGraphDestination(e.target.value)}
>
    {["A", "B", "C", "D", "E"].map((node) => (
        <option key={node} value={node}>
            {node}
        </option>
    ))}
</select>

<br /><br />

<button onClick={handleCalculateShortestRoute}>
    Find Shortest Route
</button>

{graphError && <p>{graphError}</p>}

{shortestRoute && (
    <div>

        <h3>Shortest Route Found!</h3>

        <p>
            Path: {shortestRoute.path.join(" → ")}
        </p>

        <p>
            Total Distance: {shortestRoute.total_distance} km
        </p>

        <p>
            Algorithm: {shortestRoute.algorithm}
        </p>

    </div>
)}

        </div>
    );
}

export default App;