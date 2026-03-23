"use client";

import { useState, useEffect } from "react";

export default function Maintenance() {
  const [data, setData] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);

  // Configuration for different room scenarios
  const floors = [
    {
      floor: "Floor 1",
      rooms: [
        { room: "Room 101", device: "UNIT_LAB1", type: "Heavy Use (Dusty Lab)", baseUsage: 85 },
        { room: "Room 102", device: "UNIT_OFFA", type: "Standard Office", baseUsage: 30 }
      ]
    },
    {
      floor: "Floor 2",
      rooms: [
        { room: "Room 201", device: "UNIT_CONF", type: "Occasional (Meeting)", baseUsage: 15 },
        { room: "Room 202", device: "UNIT_LAB2", type: "Medium Use (Tech Lab)", baseUsage: 55 }
      ]
    }
  ];

  // Logic to simulate different filter degradation scenarios
  function simulateMaintenanceData() {
    setIsSimulating(true);
    const simulatedResults = [];
    
    floors.forEach(f => {
      f.rooms.forEach(r => {
        // Lab environments have higher PM2.5 and VOCs
        const pm25 = Math.floor(Math.random() * r.baseUsage + 10);
        const voc = Math.floor(Math.random() * (r.baseUsage / 2) + 5);
        
        simulatedResults.push({
          unit_id: r.device,
          pm25: pm25,
          voc: voc,
          timestamp: new Date().toISOString()
        });
      });
    });
    
    setData(simulatedResults);
    setTimeout(() => setIsSimulating(false), 500);
  }

  // Predictive logic: Days remaining based on current health
  function getEstimatedDays(health, type) {
    if (health <= 0) return 0;
    const factor = type.includes("Lab") ? 0.5 : 1.2; 
    return Math.round(health * factor);
  }

  function calculateFilterHealth(pm25, voc) {
    let health = 100 - (pm25 * 0.4 + voc * 0.2); // Stricter logic for maintenance
    return Math.max(0, Math.min(100, Math.round(health)));
  }

  function getStatusStyle(health) {
    if (health > 70) return { color: "bg-green-600", label: "Healthy", icon: "✅" };
    if (health > 30) return { color: "bg-yellow-500", label: "Warning", icon: "⚠️" };
    return { color: "bg-red-600", label: "Replace Now", icon: "🚨" };
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-extrabold text-gray-800">Filter Maintenance</h2>
        <button
          onClick={simulateMaintenanceData}
          disabled={isSimulating}
          className={`${isSimulating ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'} text-white px-6 py-2 rounded-lg font-bold transition-all shadow-lg`}
        >
          {isSimulating ? "Analyzing..." : "Run System Diagnostics"}
        </button>
      </div>

      {floors.map((floor) => (
        <div key={floor.floor} className="mb-10">
          <h3 className="text-xl font-bold mb-4 text-gray-600 border-b pb-2">{floor.floor}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {floor.rooms.map((room) => {
              const latest = data.find(d => d.unit_id === room.device);
              const health = latest ? calculateFilterHealth(latest.pm25, latest.voc) : 100;
              const status = getStatusStyle(health);
              const daysLeft = getEstimatedDays(health, room.type);

              return (
                <div key={room.device} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
                  <div className={`p-4 ${status.color} text-white flex justify-between items-center`}>
                    <span className="font-bold text-lg">{room.room}</span>
                    <span className="text-xs bg-white/20 px-2 py-1 rounded uppercase tracking-wider font-semibold">
                      {room.type}
                    </span>
                  </div>
                  
                  <div className="p-5">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-gray-500 text-sm">Filter Health</span>
                      <span className={`text-2xl font-black ${health < 30 ? 'text-red-600' : 'text-gray-800'}`}>
                        {health}%
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
                      <div 
                        className={`h-3 rounded-full transition-all duration-1000 ${status.color}`}
                        style={{ width: `${health}%` }}
                      ></div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Estimated Life</p>
                        <p className="font-bold text-gray-700">{daysLeft} Days</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-[10px] text-gray-400 uppercase font-bold">Status</p>
                        <p className={`font-bold ${health < 30 ? 'text-red-500' : 'text-gray-700'}`}>
                          {status.icon} {status.label}
                        </p>
                      </div>
                    </div>

                    {health < 30 && (
                      <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-xs font-bold animate-pulse text-center">
                        PURCHASE ORDER REQUIRED: HEPA FILTER-V3
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}