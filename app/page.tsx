"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";

// Dynamic import to prevent SSR errors with Leaflet
const MapContainer = dynamic(() => import("react-leaflet").then((mod) => mod.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then((mod) => mod.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then((mod) => mod.Marker), { ssr: false });
const Circle = dynamic(() => import("react-leaflet").then((mod) => mod.Circle), { ssr: false });

export default function SafetyApp() {
  const [currentPos, setCurrentPos] = useState<[number, number]>([26.5026, 83.7780]);
  const [riskScore, setRiskScore] = useState(0);
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [status, setStatus] = useState("System Standby");
  const [contacts, setContacts] = useState([{ name: "", phone: "" }]);
  const [isVolunteer, setIsVolunteer] = useState(false);

  // 🔴 Manual Red Zones for the Prototype
  const redZones = [
    { id: 1, pos: [26.5050, 83.7800] as [number, number], radius: 300 },
    { id: 2, pos: [26.4980, 83.7750] as [number, number], radius: 250 },
  ];

  // --- AI Risk Logic (Simulating Accelerometer & Motion) ---
  useEffect(() => {
    if (!isMonitoring) return;
    const interval = setInterval(() => {
      const accel = Math.random() * 100;
      const motion = Math.random() * 100;
      const envRisk = 20;

      const combinedScore = Math.floor((accel + motion + envRisk) / 3);
      setRiskScore(combinedScore);

      if (combinedScore > 75) setStatus("🚨 DANGER: SOS ACTIVE");
      else if (combinedScore > 45) setStatus("⚠️ CAUTION: High Risk");
      else setStatus("✅ Safe Monitoring");
    }, 3000);
    return () => clearInterval(interval);
  }, [isMonitoring]);

  // --- Real-time GPS Tracking ---
  useEffect(() => {
    if (typeof window !== "undefined" && navigator.geolocation) {
      const watchId = navigator.geolocation.watchPosition(
        (pos) => setCurrentPos([pos.coords.latitude, pos.coords.longitude]),
        (err) => console.error(err),
        { enableHighAccuracy: true }
      );
      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0d1117] text-white p-4 font-sans">
      <header className="text-center py-6 border-b border-gray-800 mb-8">
        <h1 className="text-3xl font-bold text-sky-400">AI SAFETY ECOSYSTEM</h1>
        <p className="text-gray-400 text-sm">Autonomous Detection • OpenStreetMap Integration • Community Support</p>
      </header>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: AI BRAIN & CONTACTS */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-[#161b22] p-6 rounded-2xl border border-gray-800 shadow-xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">🧠 AI Risk Graph</h2>
            <div className="text-center">
              <p className={`text-lg font-bold mb-3 ${riskScore > 70 ? 'text-red-500' : 'text-green-400'}`}>{status}</p>
              
              {/* Risk Graph Visual */}
              <div className="w-full bg-gray-800 h-6 rounded-full overflow-hidden mb-4 border border-gray-700">
                <div 
                  className={`h-full transition-all duration-700 ${riskScore > 70 ? 'bg-red-600' : 'bg-sky-500'}`}
                  style={{ width: `${riskScore}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mb-6">AI processing motion & accelerometer data...</p>
              
              <button 
                onClick={() => setIsMonitoring(!isMonitoring)}
                className={`w-full py-4 rounded-xl font-bold transition-all ${isMonitoring ? 'bg-red-600' : 'bg-emerald-600 hover:bg-emerald-500'}`}
              >
                {isMonitoring ? "STOP MONITORING" : "START AI SENSORS"}
              </button>
            </div>
          </section>

          <section className="bg-[#161b22] p-6 rounded-2xl border border-gray-800">
            <h2 className="text-lg font-bold text-sky-400 mb-4">📞 Loved Ones</h2>
            <div className="space-y-3">
              {contacts.map((_, i) => (
                <div key={i} className="flex gap-2">
                  <input placeholder="Name" className="w-1/2 bg-[#0d1117] p-2 rounded border border-gray-700 text-sm" />
                  <input placeholder="Phone" className="w-1/2 bg-[#0d1117] p-2 rounded border border-gray-700 text-sm" />
                </div>
              ))}
              <button onClick={() => setContacts([...contacts, {name:"", phone:""}])} className="text-xs text-sky-400">+ Add Number</button>
            </div>
          </section>
        </div>

        {/* RIGHT: MAP & VOLUNTEERS */}
        <div className="lg:col-span-8 space-y-6">
          <section className="bg-[#161b22] p-2 rounded-2xl border border-gray-800 overflow-hidden shadow-2xl">
            <div className="p-3 text-sm text-gray-400">📍 Live Map (Red Zones Marked)</div>
            
            {/* Leaflet Map Integration */}
            <div className="h-[450px] w-full rounded-xl overflow-hidden">
              {typeof window !== "undefined" && (
                <MapContainer center={currentPos} zoom={15} style={{ height: "100%", width: "100%" }}>
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <Marker position={currentPos} />
                  
                  {redZones.map(zone => (
                    <Circle 
                      key={zone.id}
                      center={zone.pos}
                      radius={zone.radius}
                      pathOptions={{ color: 'red', fillColor: 'red', fillOpacity: 0.3 }}
                    />
                  ))}
                </MapContainer>
              )}
            </div>
          </section>

          <section className="bg-[#161b22] p-6 rounded-2xl border border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="font-bold text-lg">Volunteer Network 🤝</h3>
              <p className="text-sm text-gray-400">Be a hero. Join the local safety squad.</p>
            </div>
            <button 
              onClick={() => setIsVolunteer(!isVolunteer)}
              className={`px-8 py-3 rounded-full font-bold transition ${isVolunteer ? 'bg-sky-500 text-black' : 'border border-sky-500 text-sky-500'}`}
            >
              {isVolunteer ? "Registered Member ⭐" : "Register to Help"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}