"use client";

import { useState, useEffect } from "react";

// ✅ EC2 APIs
const CURRENT_API = "http://34.204.43.33:5000/current-data";
const PREDICT_API = "http://34.204.43.33:5000/predicted-data";

export default function Devices() {
  const [allData, setAllData] = useState([]);
  const [predictedData, setPredictedData] = useState([]);
  const [sensor, setSensor] = useState(null);
  const [showPrediction, setShowPrediction] = useState(false);

  const [floors, setFloors] = useState([
    {
      id: 1,
      name: "Floor 1",
      rooms: [
        { room: "Room 101", device: "room_1" },
        { room: "Room 102", device: "room_2" }
      ]
    },
    {
      id: 2,
      name: "Floor 2",
      rooms: [
        { room: "Room 201", device: "room_3" },
        { room: "Room 202", device: "room_4" }
      ]
    }
  ]);

  // ============================
  // 🔥 LOAD CURRENT DATA
  // ============================
  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch(CURRENT_API);
        const data = await res.json();
        setAllData(data);
      } catch (err) {
        console.error("Fetch Error:", err);
      }
    }
    loadData();
  }, []);

  // ============================
  // 🔥 LOAD PREDICTED DATA
  // ============================
  async function loadPrediction() {
    try {
      const res = await fetch(PREDICT_API);
      const data = await res.json();
      setPredictedData(data);
      setShowPrediction(true);
    } catch (err) {
      console.error("Prediction Error:", err);
    }
  }

  // ============================
  // 🔥 MERGE DATA
  // ============================
  function getRoomData(device) {
    const current = allData.find(d => d.room_id === device);
    const predicted = predictedData.find(p => p.room_id === device);

    return {
      ...current,
      predicted_iaq: predicted?.predicted_iaq || null,
      purifier_mode: predicted?.purifier_mode || null,
      status: predicted?.status || null
    };
  }

  // ============================
  // COLOR BASED ON IAQ
  // ============================
  function getIAQColor(v) {
    if (v <= 50) return "bg-green-500";
    if (v <= 100) return "bg-yellow-400";
    if (v <= 150) return "bg-orange-500";
    return "bg-red-600";
  }

  return (
    <div className="p-4">
      <h2 className="text-3xl font-bold mb-6">Devices</h2>

      {/* 🔥 BUTTON */}
      <button
        onClick={loadPrediction}
        className="mb-6 px-4 py-2 bg-blue-600 text-white rounded"
      >
        Show Prediction
      </button>

      {floors.map(f => (
        <div key={f.id} className="mb-8">
          <h3 className="font-bold text-xl mb-4">{f.name}</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {f.rooms.map((r, idx) => {
              const data = getRoomData(r.device);

              return (
                <div
                  key={idx}
                  onClick={() => setSensor(data)}
                  className={`
                    p-5 rounded-xl cursor-pointer text-white
                    shadow-md transition hover:scale-105
                    ${data?.current_iaq ? getIAQColor(data.current_iaq) : "bg-gray-400"}
                  `}
                >
                  <p className="font-bold text-lg">{r.room}</p>
                  <p className="text-sm opacity-80">{r.device}</p>

                  <p className="mt-2 text-xl font-semibold">
                    {data?.current_iaq ? `IAQ ${data.current_iaq}` : "No Data"}
                  </p>

                  {/* 🔥 SHOW ONLY AFTER BUTTON CLICK */}
                  {showPrediction && data?.predicted_iaq && (
                    <p className="text-sm mt-1">
                      Predicted: {data.predicted_iaq}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {/* ============================
          🔥 SENSOR DETAILS PANEL
      ============================ */}
      {sensor && (
        <div className="bg-white p-6 rounded-xl shadow-2xl mt-6 text-black">
          <div className="flex justify-between">
            <h3 className="font-bold text-xl mb-4">
              Room ({sensor.room_id})
            </h3>
            <button onClick={() => setSensor(null)}>✕</button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

            <div>
              <p className="text-xs text-gray-500">PM2.5</p>
              <p className="text-xl font-bold">{sensor.pm25}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">VOC</p>
              <p className="text-xl font-bold">{sensor.voc}</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Temperature</p>
              <p className="text-xl font-bold">{sensor.temperature}°C</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Humidity</p>
              <p className="text-xl font-bold">{sensor.humidity}%</p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Current IAQ</p>
              <p className="text-xl font-bold">{sensor.current_iaq}</p>
            </div>

            {/* 🔥 ONLY SHOW AFTER BUTTON */}
            {showPrediction && (
              <>
                <div>
                  <p className="text-xs text-gray-500">Predicted IAQ</p>
                  <p className="text-xl font-bold text-blue-600">
                    {sensor.predicted_iaq}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Purifier Mode</p>
                  <p className="text-lg font-bold">
                    {sensor.purifier_mode}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Status</p>
                  <p className="text-lg font-bold">
                    {sensor.status}
                  </p>
                </div>
              </>
            )}

          </div>
        </div>
      )}
    </div>
  );
}