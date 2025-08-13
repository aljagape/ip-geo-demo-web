import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export default function Home() {
  const [ipDetails, setIpDetails] = useState(null);
  const [searchIp, setSearchIp] = useState("");
  const [history, setHistory] = useState([]);
  const [error, setError] = useState("");
  const [mapCenter, setMapCenter] = useState([0, 0]);

  const token = "c478cd72bb2745";

  useEffect(() => {
    const fetchMyIp = async () => {
      try {
        const res = await fetch(`https://ipinfo.io/json?token=${token}`);
        if (!res.ok) throw new Error("Failed to fetch IP details");
        const data = await res.json();
        if (!data.loc) throw new Error("Location not available");
        const [lat, lon] = data.loc.split(",").map(Number);
        const details = {
          ip: data.ip,
          city: data.city || "-",
          region: data.region || "-",
          country: data.country || "-",
          org: data.org || "-",
          latitude: lat,
          longitude: lon,
        };
        setIpDetails(details);
        setMapCenter([lat, lon]);
        setHistory((prev) => [details, ...prev.filter((h) => h.ip !== details.ip)]);
      } catch {
        setError("Could not fetch your IP details");
      }
    };
    fetchMyIp();
  }, []);

  const fetchIpDetails = async (ip) => {
    try {
      setError("");
      const res = await fetch(`https://ipinfo.io/${ip}/json?token=${token}`);
      if (!res.ok) throw new Error("Invalid IP address");
      const data = await res.json();
      if (!data.loc) throw new Error("Invalid IP address or location not available");
      const [lat, lon] = data.loc.split(",").map(Number);
      const details = {
        ip: data.ip,
        city: data.city || "-",
        region: data.region || "-",
        country: data.country || "-",
        org: data.org || "-",
        latitude: lat,
        longitude: lon,
      };
      setIpDetails(details);
      setMapCenter([lat, lon]);
      setHistory((prev) => [details, ...prev.filter((h) => h.ip !== details.ip)]);
    } catch (err) {
      setError(err.message);
      setIpDetails(null);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchIp.trim()) return;
    fetchIpDetails(searchIp.trim());
    setSearchIp("");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  const deleteHistoryItem = (ip) => {
    setHistory((prev) => prev.filter((item) => item.ip !== ip));
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>IP Tracker</h1>
      <button onClick={handleLogout}>Logout</button>

      <form onSubmit={handleSearch} style={{ marginTop: "10px" }}>
        <input
          type="text"
          placeholder="Enter IP address"
          value={searchIp}
          onChange={(e) => setSearchIp(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {ipDetails && (
        <div style={{ marginTop: "20px" }}>
          <h2>IP Details</h2>
          <p><strong>IP:</strong> {ipDetails.ip}</p>
          <p><strong>City:</strong> {ipDetails.city}</p>
          <p><strong>Region:</strong> {ipDetails.region}</p>
          <p><strong>Country:</strong> {ipDetails.country}</p>
          <p><strong>Org:</strong> {ipDetails.org}</p>

          <MapContainer
            center={mapCenter}
            zoom={13}
            style={{ height: "300px", width: "100%", marginTop: "10px" }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={mapCenter} icon={markerIcon}>
              <Popup>{ipDetails.city}, {ipDetails.region}</Popup>
            </Marker>
          </MapContainer>
        </div>
      )}

      {history.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          <h2>Search History</h2>
          <ul>
            {history.map((item, index) => (
              <li key={index} style={{ display: "flex", alignItems: "center", marginBottom: "5px" }}>
                <span
                  style={{ cursor: "pointer", textDecoration: "underline", flexGrow: 1 }}
                  onClick={() => fetchIpDetails(item.ip)}
                >
                  {item.ip} - {item.city}, {item.country}
                </span>
                <button
                  style={{ marginLeft: "10px" }}
                  onClick={() => deleteHistoryItem(item.ip)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
