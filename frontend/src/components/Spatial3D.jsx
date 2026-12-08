import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/**
 * High-DPI 4K interactive Three.js 3D viewport for STUDENT OS.
 * Supports three architectural variants:
 * - "neural": Multi-layered crystalline neural core with gyroscopic rings & constellation nodes
 * - "mastery": Faceted academic mastery prism with score-reactive emissive core
 * - "trophy": Geometric milestone octahedron with dual orbital halos
 */
export default function Spatial3D({
  variant = "neural",
  score = 82,
  className = "",
  interactive = true,
  accentColor = "#14b8a6",
  secondaryColor = "#6366f1",
}) {
  const containerRef = useRef(null);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let animationFrameId;
    const disposables = [];

    try {
      const width = container.clientWidth || 360;
      const height = container.clientHeight || 360;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
      camera.position.set(0, 0.15, 5.4);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      // Up to 3x pixel ratio for razor-sharp 4K / Retina displays
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.25;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      // Studio 3-point + rim lighting for crisp 4K PBR shading
      const ambient = new THREE.AmbientLight(0xffffff, 0.9);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
      keyLight.position.set(4, 6, 5);
      scene.add(keyLight);

      const rimLightA = new THREE.PointLight(new THREE.Color(accentColor), 4.5, 18);
      rimLightA.position.set(-3.5, 2.2, 3.2);
      scene.add(rimLightA);

      const rimLightB = new THREE.PointLight(new THREE.Color(secondaryColor), 4.0, 18);
      rimLightB.position.set(3.5, -2.5, -2.5);
      scene.add(rimLightB);

      const root = new THREE.Group();
      scene.add(root);

      const primary = new THREE.Color(accentColor);
      const secondary = new THREE.Color(secondaryColor);

      const track = (item) => {
        disposables.push(item);
        return item;
      };

      const orbitals = [];

      if (variant === "neural") {
        // Inner glowing crystalline icosahedron
        const coreGeo = track(new THREE.IcosahedronGeometry(1.05, 1));
        const coreMat = track(
          new THREE.MeshPhysicalMaterial({
            color: primary,
            emissive: primary,
            emissiveIntensity: 0.35,
            roughness: 0.12,
            metalness: 0.15,
            clearcoat: 1.0,
            clearcoatRoughness: 0.08,
            iridescence: 0.85,
            iridescenceIOR: 1.4,
            flatShading: true,
          })
        );
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        root.add(coreMesh);

        // Outer translucent geodesic glass cage
        const cageGeo = track(new THREE.IcosahedronGeometry(1.42, 1));
        const cageMat = track(
          new THREE.MeshBasicMaterial({
            color: 0x99f6e4,
            wireframe: true,
            transparent: true,
            opacity: 0.32,
          })
        );
        const cageMesh = new THREE.Mesh(cageGeo, cageMat);
        root.add(cageMesh);

        // 3 Precision gyroscopic orbital rings with orbiting satellite nodes
        const ringConfigs = [
          { radius: 1.82, tube: 0.018, tiltX: 0.85, tiltY: 0.3, speed: 0.45, color: accentColor },
          { radius: 2.05, tube: 0.015, tiltX: -0.65, tiltY: 0.9, speed: -0.35, color: secondaryColor },
          { radius: 2.25, tube: 0.012, tiltX: 0.2, tiltY: -0.7, speed: 0.25, color: "#38bdf8" },
        ];

        ringConfigs.forEach((cfg, idx) => {
          const ringGroup = new THREE.Group();
          ringGroup.rotation.set(cfg.tiltX, cfg.tiltY, idx * 0.5);

          const torusGeo = track(new THREE.TorusGeometry(cfg.radius, cfg.tube, 20, 128));
          const torusMat = track(
            new THREE.MeshStandardMaterial({
              color: new THREE.Color(cfg.color),
              emissive: new THREE.Color(cfg.color),
              emissiveIntensity: 0.6,
              metalness: 0.85,
              roughness: 0.2,
              transparent: true,
              opacity: 0.8,
            })
          );
          ringGroup.add(new THREE.Mesh(torusGeo, torusMat));

          // Satellite node
          const satGeo = track(new THREE.SphereGeometry(0.085, 24, 24));
          const satMat = track(
            new THREE.MeshStandardMaterial({
              color: 0xffffff,
              emissive: new THREE.Color(cfg.color),
              emissiveIntensity: 1.4,
              roughness: 0.1,
              metalness: 0.2,
            })
          );
          const sat = new THREE.Mesh(satGeo, satMat);
          sat.position.set(cfg.radius, 0, 0);
          ringGroup.add(sat);

          root.add(ringGroup);
          orbitals.push({ group: ringGroup, speed: cfg.speed, mesh: coreMesh, cage: cageMesh });
        });
      } else if (variant === "mastery") {
        const normalized = Math.max(0.2, Math.min(1, (Number(score) || 75) / 100));
        const prismColor = normalized >= 0.8 ? primary : normalized >= 0.6 ? new THREE.Color("#0ea5e9") : new THREE.Color("#f59e0b");

        const outerGeo = track(new THREE.DodecahedronGeometry(1.22, 0));
        const outerMat = track(
          new THREE.MeshPhysicalMaterial({
            color: prismColor,
            emissive: prismColor,
            emissiveIntensity: 0.22 + normalized * 0.25,
            roughness: 0.08,
            metalness: 0.2,
            clearcoat: 1,
            clearcoatRoughness: 0.05,
            iridescence: 0.9,
            flatShading: true,
          })
        );
        const prism = new THREE.Mesh(outerGeo, outerMat);
        root.add(prism);

        const wireGeo = track(new THREE.DodecahedronGeometry(1.52, 0));
        const wireMat = track(
          new THREE.MeshBasicMaterial({
            color: prismColor,
            wireframe: true,
            transparent: true,
            opacity: 0.28,
          })
        );
        const wire = new THREE.Mesh(wireGeo, wireMat);
        root.add(wire);

        const ringGeo = track(new THREE.TorusGeometry(1.92, 0.022, 24, 128));
        const ringMat = track(
          new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: prismColor,
            emissiveIntensity: 0.5,
            metalness: 0.9,
            roughness: 0.15,
          })
        );
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.set(1.1, 0.35, 0);
        root.add(ring);

        orbitals.push({ group: ring, speed: 0.4, mesh: prism, cage: wire });
      } else {
        // Trophy / Milestone emblem
        const gemGeo = track(new THREE.OctahedronGeometry(1.18, 0));
        const gemMat = track(
          new THREE.MeshPhysicalMaterial({
            color: new THREE.Color("#f59e0b"),
            emissive: new THREE.Color("#d97706"),
            emissiveIntensity: 0.35,
            roughness: 0.08,
            metalness: 0.35,
            clearcoat: 1,
            iridescence: 0.75,
            flatShading: true,
          })
        );
        const gem = new THREE.Mesh(gemGeo, gemMat);
        root.add(gem);

        const haloGeo = track(new THREE.TorusGeometry(1.75, 0.028, 24, 128));
        const haloMat = track(
          new THREE.MeshStandardMaterial({
            color: new THREE.Color("#fde68a"),
            emissive: new THREE.Color("#f59e0b"),
            emissiveIntensity: 0.6,
            metalness: 0.9,
            roughness: 0.15,
          })
        );
        const haloA = new THREE.Mesh(haloGeo, haloMat);
        haloA.rotation.set(0.9, 0.3, 0);
        root.add(haloA);

        const haloB = new THREE.Mesh(
          track(new THREE.TorusGeometry(2.05, 0.016, 20, 128)),
          track(
            new THREE.MeshStandardMaterial({
              color: primary,
              emissive: primary,
              emissiveIntensity: 0.55,
              metalness: 0.85,
              roughness: 0.2,
            })
          )
        );
        haloB.rotation.set(-0.7, 0.6, 0.4);
        root.add(haloB);

        orbitals.push({ group: haloA, speed: 0.45, mesh: gem, cage: haloB });
      }

      // Floating 3D Constellation Particle Field
      const particleCount = 110;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        const radius = 2.2 + Math.random() * 2.0;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = radius * Math.cos(phi);
      }
      const particlesGeo = track(new THREE.BufferGeometry());
      particlesGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particlesMat = track(
        new THREE.PointsMaterial({
          color: variant === "trophy" ? 0xfbbf24 : 0x5eead4,
          size: 0.045,
          transparent: true,
          opacity: 0.75,
          sizeAttenuation: true,
        })
      );
      const particles = new THREE.Points(particlesGeo, particlesMat);
      scene.add(particles);

      // Interactive pointer & drag state
      let isDragging = false;
      let prevX = 0;
      let prevY = 0;
      let targetRotX = 0.15;
      let targetRotY = 0;
      let pointerX = 0;
      let pointerY = 0;

      const onPointerDown = (e) => {
        if (!interactive) return;
        isDragging = true;
        prevX = e.clientX;
        prevY = e.clientY;
      };

      const onPointerMove = (e) => {
        if (!interactive) return;
        const rect = container.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 0.5;
        pointerY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 0.5;
        if (isDragging) {
          const dx = e.clientX - prevX;
          const dy = e.clientY - prevY;
          targetRotY += dx * 0.01;
          targetRotX += dy * 0.01;
          prevX = e.clientX;
          prevY = e.clientY;
        }
      };

      const onPointerUp = () => {
        isDragging = false;
      };

      container.addEventListener("pointerdown", onPointerDown);
      window.addEventListener("pointermove", onPointerMove);
      window.addEventListener("pointerup", onPointerUp);

      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const w = entry.contentRect.width;
          const h = entry.contentRect.height;
          if (w > 0 && h > 0) {
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
          }
        }
      });
      resizeObserver.observe(container);

      const clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();

        if (!isDragging) {
          targetRotY += 0.0045;
        }

        root.rotation.y += (targetRotY + pointerX - root.rotation.y) * 0.06;
        root.rotation.x += (targetRotX + pointerY - root.rotation.x) * 0.06;
        root.position.y = Math.sin(elapsed * 1.4) * 0.08;

        orbitals.forEach((item, idx) => {
          item.group.rotation.z += item.speed * 0.01;
          if (item.mesh && idx === 0) {
            item.mesh.rotation.y = elapsed * 0.25;
          }
          if (item.cage) {
            item.cage.rotation.y = -elapsed * 0.18;
            item.cage.rotation.x = Math.sin(elapsed * 0.5) * 0.12;
          }
        });

        particles.rotation.y = elapsed * 0.04;
        particles.rotation.x = Math.cos(elapsed * 0.2) * 0.05;

        renderer.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationFrameId);
        resizeObserver.disconnect();
        container.removeEventListener("pointerdown", onPointerDown);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("pointerup", onPointerUp);
        disposables.forEach((d) => {
          if (typeof d.dispose === "function") d.dispose();
        });
        renderer.dispose();
      };
    } catch {
      setWebglError(true);
    }
  }, [variant, score, interactive, accentColor, secondaryColor]);

  if (webglError) {
    return (
      <div className={`flex items-center justify-center rounded-2xl border border-line bg-surface/60 ${className}`}>
        <div className="h-24 w-24 rounded-full bg-gradient-to-br from-accent/30 to-indigo-500/30 blur-sm" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative select-none ${interactive ? "cursor-grab active:cursor-grabbing" : ""} ${className}`}
      title={interactive ? "Drag to rotate 3D model" : undefined}
    />
  );
}
