"use client";

import { useState, useEffect } from "react";
import { Bar } from "react-chartjs-2";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// ✅ NEW APIs
const CURRENT_API = "http://34.204.43.33:5000/current-data";
const PREDICT_API = "http://34.204.43.33:5000/predicted-data";

export default function Analytics() {

  const [chartData, setChartData] = useState(null);

  const rooms = [
    { name: "Room 101", id: "room_1" },
    { name: "Room 102", id: "room_2" },
    { name: "Room 201", id: "room_3" },
    { name: "Room 202", id: "room_4" }
  ];

  // ============================
  // 🔥 FETCH BOTH DATA
  // ============================
  async function fetchAnalytics() {
    try {
      const [currentRes, predictRes] = await Promise.all([
        fetch(CURRENT_API),
        fetch(PREDICT_API)
      ]);

      const currentData = await currentRes.json();
      const predictedData = await predictRes.json();

      console.log("Current:", currentData);
      console.log("Predicted:", predictedData);

      if (!currentData || currentData.length === 0) {
        alert("No data available");
        return;
      }

      const labels = rooms.map(r => r.name);

      // ============================
      // 🔥 MAP CURRENT DATA
      // ============================
      const pm25 = rooms.map(r => {
        const d = currentData.find(x => x.room_id === r.id);
        return d ? d.pm25 : 0;
      });

      const voc = rooms.map(r => {
        const d = currentData.find(x => x.room_id === r.id);
        return d ? d.voc : 0;
      });

      const temp = rooms.map(r => {
        const d = currentData.find(x => x.room_id === r.id);
        return d ? d.temperature : 0;
      });

      const humidity = rooms.map(r => {
        const d = currentData.find(x => x.room_id === r.id);
        return d ? d.humidity : 0;
      });

      const currentIAQ = rooms.map(r => {
        const d = currentData.find(x => x.room_id === r.id);
        return d ? d.current_iaq : 0;
      });

      // ============================
      // 🔥 MAP PREDICTED DATA
      // ============================
      const predictedIAQ = rooms.map(r => {
        const d = predictedData.find(x => x.room_id === r.id);
        return d ? d.predicted_iaq : 0;
      });

      // ============================
      // 🔥 SET CHART
      // ============================
      setChartData({
        labels,
        datasets: [
          {
            label: "PM2.5",
            data: pm25,
            backgroundColor: "rgba(255,99,132,0.6)"
          },
          {
            label: "VOC",
            data: voc,
            backgroundColor: "rgba(75,192,192,0.6)"
          },
          {
            label: "Temperature",
            data: temp,
            backgroundColor: "rgba(255,206,86,0.6)"
          },
          {
            label: "Humidity",
            data: humidity,
            backgroundColor: "rgba(153,102,255,0.6)"
          },
          {
            label: "Current IAQ",
            data: currentIAQ,
            backgroundColor: "rgba(255,159,64,0.8)"
          },
          {
            label: "Predicted IAQ",
            data: predictedIAQ,
            backgroundColor: "rgba(54,162,235,0.9)"
          }
        ]
      });

    } catch (error) {
      console.error("Analytics Fetch Error:", error);
      alert("Error loading analytics");
    }
  }

  // ============================
  // 🔥 AUTO LOAD
  // ============================
  useEffect(() => {
    fetchAnalytics();
    const interval = setInterval(fetchAnalytics, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div>

      <h2 className="text-3xl font-bold mb-6">
        Room Analytics (Live Comparison)
      </h2>

      {chartData && (
        <div className="bg-white p-6 rounded-xl shadow">

          <h3 className="text-xl font-semibold mb-4">
            Live Sensor Comparison (All Rooms)
          </h3>

          <Bar data={chartData} />

        </div>
      )}

    </div>
  );
}