
import { useEffect, useRef, useState } from "react";
import {
    MapContainer,
    TileLayer,
    CircleMarker,
    Polyline,
    Popup,
    useMap
} from "react-leaflet";

import api from "../services/api";
import "./NavigoMap.css";


function MapAutoFit({ start, destination, route }) {
    const map = useMap();

    useEffect(() => {
        if (route?.coordinates?.length > 1) {
            map.fitBounds(route.coordinates, {
                padding: [40, 40]
            });
        } else if (start && destination) {
            map.fitBounds(
                [
                    [start.latitude, start.longitude],
                    [destination.latitude, destination.longitude]
                ],
                { padding: [40, 40] }
            );
        } else if (start) {
            map.setView([start.latitude, start.longitude], 15);
        } else if (destination) {
            map.setView(
                [destination.latitude, destination.longitude],
                15
            );
        }
    }, [map, start, destination, route]);

    return null;
}


function NavigoMap() {

    const [startQuery, setStartQuery] = useState("");
    const [destinationQuery, setDestinationQuery] = useState("");

    const [startResults, setStartResults] = useState([]);
    const [destinationResults, setDestinationResults] = useState([]);

    const [start, setStart] = useState(null);
    const [destination, setDestination] = useState(null);

    const [searching, setSearching] = useState(false);
    const [loading, setLoading] = useState(false);

    const [route, setRoute] = useState(null);
    const [error, setError] = useState("");

    const lastSearchTime = useRef(0);


    // Search for locations using OpenStreetMap Nominatim.
    const searchLocation = async (query, locationType) => {

        if (!query.trim()) {
            setError("Please enter a location.");
            return;
        }

        setSearching(true);
        setError("");

        try {
            const waitTime = Math.max(
                0,
                1000 - (Date.now() - lastSearchTime.current)
            );

            if (waitTime > 0) {
                await new Promise(resolve =>
                    setTimeout(resolve, waitTime)
                );
            }

            lastSearchTime.current = Date.now();

            const url = new URL(
                "https://nominatim.openstreetmap.org/search"
            );

            url.search = new URLSearchParams({
                q: query,
                format: "jsonv2",
                limit: "5",
                countrycodes: "in"
            }).toString();

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(
                    "Location search failed. Please try again."
                );
            }

            const results = await response.json();

            if (locationType === "start") {
                setStartResults(results);
            } else {
                setDestinationResults(results);
            }

            if (results.length === 0) {
                setError("No matching locations found.");
            }

        } catch (err) {
            setError(
                err.message || "Unable to search for this location."
            );
        } finally {
            setSearching(false);
        }
    };


    // Save the selected location.
    const selectLocation = (place, locationType) => {

        const selectedPlace = {
            name: place.display_name,
            latitude: Number(place.lat),
            longitude: Number(place.lon)
        };

        setRoute(null);
        setError("");

        if (locationType === "start") {
            setStart(selectedPlace);
            setStartQuery(place.display_name);
            setStartResults([]);
        } else {
            setDestination(selectedPlace);
            setDestinationQuery(place.display_name);
            setDestinationResults([]);
        }
    };


    // Calculate the shortest road route.
    const findRoute = async () => {

        if (!start || !destination) {
            setError("Please select both locations first.");
            return;
        }

        setLoading(true);
        setError("");
        setRoute(null);

        try {
            const response = await api.post("/routes/find", {
                start_latitude: start.latitude,
                start_longitude: start.longitude,
                end_latitude: destination.latitude,
                end_longitude: destination.longitude
            });

            setRoute(response.data.route);

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.message ||
                "Unable to find route."
            );
        } finally {
            setLoading(false);
        }
    };


    // Clear the form and map.
    const clearRoute = () => {
        setStart(null);
        setDestination(null);

        setStartQuery("");
        setDestinationQuery("");

        setStartResults([]);
        setDestinationResults([]);

        setRoute(null);
        setError("");
    };


    return (
        <div className="navigo-page">

            <div className="navigo-shell">

                {/* Top navigation */}
                <header className="navigo-topbar">

                    <div className="navigo-brand">
                        <div className="brand-logo">N</div>

                        <div className="brand-text">
                            <h2>Navigo</h2>
                            <span>SMART ROUTE PLANNER</span>
                        </div>
                    </div>

                    <div className="network-status">
                        <span className="status-dot"></span>
                        Pune road network
                    </div>

                </header>


                {/* Page introduction */}
                <section className="navigo-intro">

                    <div className="intro-tag">
                        EXPLORE. PLAN. NAVIGATE.
                    </div>

                    <h1>
                        Find your route.
                        <span> Travel smarter.</span>
                    </h1>

                    <p>
                        Choose your starting point and destination.
                        Navigo finds the shortest road-distance route
                        between them.
                    </p>

                </section>


                {/* Main workspace */}
                <main className="navigo-workspace">


                    {/* Left route planner */}
                    <aside className="planner-panel">

                        <div className="panel-heading">

                            <div>
                                <span className="panel-eyebrow">
                                    YOUR JOURNEY
                                </span>

                                <h2>Plan your route</h2>
                            </div>

                            <div className="panel-icon">
                                ↗
                            </div>

                        </div>


                        <div className="route-form">


                            {/* Starting location */}
                            <div className="location-field">

                                <label>
                                    <span className="location-dot start-dot"></span>
                                    STARTING POINT
                                </label>

                                <div className="search-control">

                                    <input
                                        type="text"
                                        placeholder="Where are you starting?"
                                        value={startQuery}
                                        onChange={(e) => {
                                            setStartQuery(e.target.value);
                                            setStart(null);
                                            setStartResults([]);
                                            setRoute(null);
                                        }}
                                    />

                                    <button
                                        type="button"
                                        className="search-button"
                                        onClick={() =>
                                            searchLocation(
                                                startQuery,
                                                "start"
                                            )
                                        }
                                        disabled={searching}
                                    >
                                        {searching
                                            ? "..."
                                            : "Search"}
                                    </button>

                                </div>


                                {startResults.length > 0 && (
                                    <div className="search-results">

                                        {startResults.map((place) => (
                                            <button
                                                type="button"
                                                key={place.place_id}
                                                onClick={() =>
                                                    selectLocation(
                                                        place,
                                                        "start"
                                                    )
                                                }
                                            >
                                                {place.display_name}
                                            </button>
                                        ))}

                                    </div>
                                )}


                                {start && (
                                    <div className="selected-location">
                                        <span>✓</span>
                                        <p>{start.name}</p>
                                    </div>
                                )}

                            </div>


                            {/* Destination */}
                            <div className="location-field destination-field">

                                <label>
                                    <span className="location-dot destination-dot"></span>
                                    DESTINATION
                                </label>

                                <div className="search-control">

                                    <input
                                        type="text"
                                        placeholder="Where are you going?"
                                        value={destinationQuery}
                                        onChange={(e) => {
                                            setDestinationQuery(e.target.value);
                                            setDestination(null);
                                            setDestinationResults([]);
                                            setRoute(null);
                                        }}
                                    />

                                    <button
                                        type="button"
                                        className="search-button"
                                        onClick={() =>
                                            searchLocation(
                                                destinationQuery,
                                                "destination"
                                            )
                                        }
                                        disabled={searching}
                                    >
                                        {searching
                                            ? "..."
                                            : "Search"}
                                    </button>

                                </div>


                                {destinationResults.length > 0 && (
                                    <div className="search-results">

                                        {destinationResults.map((place) => (
                                            <button
                                                type="button"
                                                key={place.place_id}
                                                onClick={() =>
                                                    selectLocation(
                                                        place,
                                                        "destination"
                                                    )
                                                }
                                            >
                                                {place.display_name}
                                            </button>
                                        ))}

                                    </div>
                                )}


                                {destination && (
                                    <div className="selected-location">
                                        <span>✓</span>
                                        <p>{destination.name}</p>
                                    </div>
                                )}

                            </div>

                        </div>


                        {/* Action buttons */}
                        <div className="planner-actions">

                            <button
                                type="button"
                                className="find-route-button"
                                onClick={findRoute}
                                disabled={!start || !destination || loading}
                            >
                                {loading
                                    ? "Calculating route..."
                                    : "Find shortest route  →"}
                            </button>

                            <button
                                type="button"
                                className="clear-button"
                                onClick={clearRoute}
                            >
                                Clear
                            </button>

                        </div>


                        {/* Error message */}
                        {error && (
                            <div className="map-error" role="alert">
                                <span>!</span>
                                {error}
                            </div>
                        )}


                        {/* Route summary */}
                        {route && (
                            <div className="route-summary">

                                <div className="summary-heading">
                                    <span className="summary-check">✓</span>

                                    <div>
                                        <span>ROUTE CALCULATED</span>
                                        <h3>Your shortest route</h3>
                                    </div>
                                </div>

                                <div className="route-stats">

                                    <div className="route-stat">
                                        <strong>
                                            {route.distance_km}
                                        </strong>
                                        <span>KILOMETRES</span>
                                    </div>

                                    <div className="stat-divider"></div>

                                    <div className="route-stat">
                                        <strong>
                                            {route.number_of_nodes}
                                        </strong>
                                        <span>ROAD NODES</span>
                                    </div>

                                </div>

                                <p className="algorithm-note">
                                    Calculated using Dijkstra's shortest
                                    path algorithm.
                                </p>

                            </div>
                        )}


                        {!route && (
                            <div className="planner-tip">
                                <span className="tip-icon">i</span>

                                <p>
                                    <strong>Quick tip</strong>
                                    <br />
                                    Search for a place, then select the
                                    correct result before calculating
                                    your route.
                                </p>
                            </div>
                        )}

                    </aside>


                    {/* Right map panel */}
                    <section className="map-panel">

                        <div className="map-panel-header">

                            <div>
                                <span className="panel-eyebrow">
                                    NAVIGATION VIEW
                                </span>

                                <h2>Explore the map</h2>
                            </div>

                            <div className="map-legend">

                                <span>
                                    <i className="legend-start"></i>
                                    Start
                                </span>

                                <span>
                                    <i className="legend-destination"></i>
                                    Destination
                                </span>

                            </div>

                        </div>


                        <div className="map-canvas">

                            <MapContainer
                                center={[18.52405, 73.8579]}
                                zoom={14}
                                scrollWheelZoom={false}
                                className="navigo-map"
                            >

                                <TileLayer
                                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />

                                <MapAutoFit
                                    start={start}
                                    destination={destination}
                                    route={route}
                                />


                                {start && (
                                    <CircleMarker
                                        center={[
                                            start.latitude,
                                            start.longitude
                                        ]}
                                        radius={9}
                                        pathOptions={{
                                            color: "#166534",
                                            fillColor: "#22c55e",
                                            fillOpacity: 1
                                        }}
                                    >
                                        <Popup>
                                            Starting point: {start.name}
                                        </Popup>
                                    </CircleMarker>
                                )}


                                {destination && (
                                    <CircleMarker
                                        center={[
                                            destination.latitude,
                                            destination.longitude
                                        ]}
                                        radius={9}
                                        pathOptions={{
                                            color: "#b91c1c",
                                            fillColor: "#ef4444",
                                            fillOpacity: 1
                                        }}
                                    >
                                        <Popup>
                                            Destination: {destination.name}
                                        </Popup>
                                    </CircleMarker>
                                )}


                                {route && (
                                    <Polyline
                                        positions={route.coordinates}
                                        pathOptions={{
                                            color: "#16a34a",
                                            weight: 5,
                                            opacity: 0.9
                                        }}
                                    />
                                )}

                            </MapContainer>

                        </div>


                        <div className="map-footer">
                            <span>
                                Map data © OpenStreetMap contributors
                            </span>

                            <span>
                                Use + / − to zoom
                            </span>
                        </div>

                    </section>

                </main>


                {/* Footer */}
                <footer className="navigo-footer">
                    <span>Navigo</span>
                    <span>Shortest road-distance route planning</span>
                </footer>

            </div>
        </div>
    );
}

export default NavigoMap;
