import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function Osi3DScene({ modules, activeLayerNumber, darkMode }) {
  const mountRef = useRef(null);
  const activeRef = useRef(activeLayerNumber);

  useEffect(() => {
    activeRef.current = activeLayerNumber;
  }, [activeLayerNumber]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(darkMode ? 0x0f172a : 0xf8fafc);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(5.5, 4.2, 8.5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, darkMode ? 0.7 : 0.9);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(5, 10, 7);
    scene.add(dirLight);

    // Build 7 OSI Layer Plates
    const stackGroup = new THREE.Group();
    const layerMeshes = [];

    const layers = modules.length
      ? modules
      : [
          { layerNumber: 1, color: "#ef4444" },
          { layerNumber: 2, color: "#f97316" },
          { layerNumber: 3, color: "#eab308" },
          { layerNumber: 4, color: "#22c55e" },
          { layerNumber: 5, color: "#06b6d4" },
          { layerNumber: 6, color: "#3b82f6" },
          { layerNumber: 7, color: "#a855f7" },
        ];

    layers.forEach((mod, idx) => {
      const geo = new THREE.BoxGeometry(3.6, 0.38, 2.2);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(mod.color),
        roughness: 0.25,
        metalness: 0.15,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = (idx - 3) * 0.78;
      mesh.userData = { layerNumber: mod.layerNumber };
      stackGroup.add(mesh);
      layerMeshes.push(mesh);
    });

    scene.add(stackGroup);

    // Animated Data Packets travelling up and down the OSI Stack
    const packetGeo = new THREE.SphereGeometry(0.16, 16, 16);
    const packetMat1 = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.8,
    });
    const packetMat2 = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.8,
    });

    const packetUp = new THREE.Mesh(packetGeo, packetMat1);
    const packetDown = new THREE.Mesh(packetGeo, packetMat2);
    scene.add(packetUp);
    scene.add(packetDown);

    // Animation Loop
    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Gentle 3D rotation
      stackGroup.rotation.y = Math.sin(t * 0.35) * 0.45;

      // Highlight active OSI layer
      layerMeshes.forEach((mesh) => {
        const isSelected = mesh.userData.layerNumber === activeRef.current;
        const targetScale = isSelected ? 1.12 : 1.0;
        mesh.scale.x += (targetScale - mesh.scale.x) * 0.1;
        mesh.scale.z += (targetScale - mesh.scale.z) * 0.1;
        mesh.material.opacity = isSelected ? 1.0 : 0.55;
      });

      // Encapsulation (down) & Decapsulation (up) packet motion
      packetUp.position.set(2.3, ((t * 1.4) % 5.4) - 2.7, 0);
      packetDown.position.set(-2.3, 2.7 - ((t * 1.4) % 5.4), 0);

      renderer.render(scene, camera);
    };

    animate();

    // Handle Resize
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [modules, darkMode]);

  return (
    <div className="relative w-full h-72 md:h-80 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm">
      <div ref={mountRef} className="w-full h-full" />
      <div className="absolute bottom-3 left-3 bg-white/85 dark:bg-slate-900/85 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
        3D OSI Stack • Blue: Decapsulation (Up) | Red: Encapsulation (Down)
      </div>
    </div>
  );
}