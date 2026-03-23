"use client";

import { useState, useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// ✅ NEW API
const API_URL = "http://34.204.43.33:5000/current-data";

export default function Dashboard() {
  const [allData, setAllData] = useState([]);
  const canvasRef = useRef(null);
  const roomsRef = useRef([]);

  const roomLayout = [
    { id: "Room 101", dev: "room_1", x: -7, z: 0, w: 12, d: 10, y: 0 },
    { id: "Room 102", dev: "room_2", x: 5, z: 0, w: 7, d: 7, y: 0 },
    { id: "Room 201", dev: "room_3", x: -7, z: 0, w: 12, d: 10, y: 8 },
    { id: "Room 202", dev: "room_4", x: 5, z: 0, w: 7, d: 7, y: 8 }
  ];

  // =========================
  // 🔥 FETCH CURRENT DATA
  // =========================
  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await fetch(API_URL);
        const data = await res.json();
        console.log("API DATA:", data);
        setAllData(data);
      } catch (e) {
        console.error("Fetch error:", e);
      }
    };

    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  // =========================
  // 🔥 3D SETUP
  // =========================
  useEffect(() => {
    if (!canvasRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xffffff);

    const camera = new THREE.PerspectiveCamera(
      60,
      canvasRef.current.clientWidth / canvasRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(22, 18, 28);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
    canvasRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));

    const light = new THREE.PointLight(0xffffff, 1);
    light.position.set(10, 20, 10);
    scene.add(light);

    const internalRooms = [];

    const addPurifier = (x, y, z) => {
      const p = new THREE.Mesh(
        new THREE.BoxGeometry(0.4, 0.7, 0.15),
        new THREE.MeshPhongMaterial({ color: 0x222222 })
      );
      p.position.set(x, y, z);
      scene.add(p);
    };

    [0, 8].forEach(y => {
      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(32, 0.1, 22),
        new THREE.MeshPhongMaterial({ color: 0xf0f0f0 })
      );
      slab.position.y = y;
      scene.add(slab);
    });

    roomLayout.forEach(r => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(r.w, 5, r.d),
        new THREE.MeshPhongMaterial({
          transparent: true,
          opacity: 0.3,
          color: 0xcccccc
        })
      );

      mesh.position.set(r.x, r.y + 2.5, r.z);
      mesh.userData = { room_id: r.dev };

      scene.add(mesh);
      internalRooms.push(mesh);

      const area = r.w * r.d;

      const backWallZ = r.z - (r.d / 2) + 0.2;
      const frontWallZ = r.z + (r.d / 2) - 0.2;

      const height = r.y + 1;
      const purifierCount = Math.max(1, Math.floor(area / 50));

      if (purifierCount >= 2) {
        addPurifier(r.x, height, backWallZ);
        addPurifier(r.x, height, frontWallZ);

        if (purifierCount > 2) {
          addPurifier(r.x - 2, height, backWallZ);
          addPurifier(r.x + 2, height, frontWallZ);
        }
      } else {
        addPurifier(r.x, height, backWallZ);
      }
    });

    roomsRef.current = internalRooms;

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      renderer.dispose();
      if (canvasRef.current) canvasRef.current.innerHTML = "";
    };
  }, []);

  // =========================
  // 🔥 UPDATE COLORS (FIXED)
  // =========================
  useEffect(() => {
    roomsRef.current.forEach(mesh => {
      const data = allData.find(d => d.room_id === mesh.userData.room_id);

      if (data) {
        const iaq = data.current_iaq; // ✅ FIXED

        let color = 0x4ade80; // green

        if (iaq > 150) color = 0xef4444; // red
        else if (iaq > 80) color = 0xfacc15; // yellow

        mesh.material.color.setHex(color);
      }
    });
  }, [allData]);

  // =========================
  // 🔥 STATS (FIXED)
  // =========================
  const avgIAQ =
    allData.length > 0
      ? (
          allData.reduce((sum, d) => sum + d.current_iaq, 0) /
          allData.length
        ).toFixed(1)
      : 0;

  return (
    <div className="flex h-screen w-full bg-[#f4f7f6]">
      <main className="flex-1 flex flex-col p-8 overflow-hidden">
        <header className="mb-6">
          <h2 className="text-2xl font-bold">Air Monitoring Dashboard</h2>
        </header>

        {/* STATS */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-5 rounded-xl shadow">
            <h4 className="text-xs text-gray-400">Average IAQ</h4>
            <p className="text-3xl font-bold text-blue-600">{avgIAQ}</p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <h4 className="text-xs text-gray-400">Rooms</h4>
            <p className="text-3xl font-bold">{allData.length}</p>
          </div>

          <div className="bg-white p-5 rounded-xl shadow">
            <h4 className="text-xs text-gray-400">System</h4>
            <p className="text-xl font-bold text-green-600">ACTIVE</p>
          </div>
        </div>

        {/* 3D VIEW */}
        <section className="flex-1 bg-white rounded-xl shadow relative">
          <div className="absolute top-4 left-4 text-sm">
            <p>🟢 Good</p>
            <p>🟡 Moderate</p>
            <p>🔴 Poor</p>
          </div>

          <div ref={canvasRef} className="w-full h-full" />
        </section>
      </main>
    </div>
  );
}