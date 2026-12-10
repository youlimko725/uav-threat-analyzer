import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import DronesList from "./components/DronesList";
import CreateDrone from "./components/CreateDrone";

function App() {
  return (
    <Router>
      <div className="container">
        <nav>
          <Link to="/">Counter-UAV Threat Analyzer</Link> |{" "}
          <Link to="/">Readings</Link> | <Link to="/create">Add Reading</Link>
        </nav>
        <h1>Counter-UAV Threat Analyzer</h1>
        <p>
          Velocity and distance in, threat level out. Based on the 2020 IEEE
          IRC paper on UAV threat assessment.
        </p>
        <Routes>
          <Route path="/" element={<DronesList />} />
          <Route path="/create" element={<CreateDrone />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
