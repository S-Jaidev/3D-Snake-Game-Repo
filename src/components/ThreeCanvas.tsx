import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { FoodItem, GameSettings, GameTheme, SnakeSkin, Vector3D } from '../types';

interface ThreeCanvasProps {
  snake: Vector3D[];
  direction: Vector3D;
  food: FoodItem | null;
  skin: SnakeSkin;
  theme: GameTheme;
  settings: GameSettings;
  gridSize: number;
  gameState: 'MENU' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';
}

export const ThreeCanvas: React.FC<ThreeCanvasProps> = ({
  snake,
  direction,
  food,
  skin,
  theme,
  settings,
  gridSize,
  gameState,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const snakeMeshesRef = useRef<THREE.Mesh[]>([]);
  const foodMeshRef = useRef<THREE.Group | null>(null);
  const particleGroupRef = useRef<THREE.Points | null>(null);
  const requestRef = useRef<number | null>(null);

  const snakeTargetsRef = useRef<Vector3D[]>(snake);
  const directionRef = useRef<Vector3D>(direction);
  const settingsRef = useRef<GameSettings>(settings);

  // Sync refs
  useEffect(() => {
    snakeTargetsRef.current = snake;
  }, [snake]);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  // Setup Three.js Scene
  useEffect(() => {
    if (!mountRef.current) return;

    // 1. Scene, Camera & Renderer
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(theme.fogColor, 0.02);

    const camera = new THREE.PerspectiveCamera(
      settings.cameraFOV || 65,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    rendererRef.current = renderer;
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    mountRef.current.appendChild(renderer.domElement);

    // 2. Lighting
    const ambientLight = new THREE.AmbientLight(theme.ambientColor, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(20, 40, 20);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 100;
    const shadowD = gridSize * 1.5;
    dirLight.shadow.camera.left = -shadowD;
    dirLight.shadow.camera.right = shadowD;
    dirLight.shadow.camera.top = shadowD;
    dirLight.shadow.camera.bottom = -shadowD;
    scene.add(dirLight);

    // Point Light for Snake Head Glow
    const headLight = new THREE.PointLight(skin.glowColor, 2, 10);
    headLight.name = 'headLight';
    scene.add(headLight);

    // 3. Environment: Floor & Grid
    const floorGeo = new THREE.PlaneGeometry(gridSize * 2, gridSize * 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: theme.skyColor,
      roughness: 0.8,
      metalness: 0.2,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = -0.5;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    // Grid Helper Lines
    const gridHelper = new THREE.GridHelper(gridSize * 2, gridSize * 2, theme.gridColor, theme.gridColor);
    gridHelper.position.y = -0.48;
    scene.add(gridHelper);

    // Boundary Perimeter Wall Pillars
    const borderGroup = new THREE.Group();
    const half = gridSize;
    const wallMat = new THREE.MeshStandardMaterial({
      color: theme.wallColor,
      emissive: theme.wallColor,
      emissiveIntensity: 0.4,
      roughness: 0.2,
      metalness: 0.8,
    });

    const pillarGeo = new THREE.BoxGeometry(0.4, 2, 0.4);
    for (let x = -half; x <= half; x += 2) {
      for (let z of [-half, half]) {
        const p1 = new THREE.Mesh(pillarGeo, wallMat);
        p1.position.set(x, 0.5, z);
        borderGroup.add(p1);

        const p2 = new THREE.Mesh(pillarGeo, wallMat);
        p2.position.set(z, 0.5, x);
        borderGroup.add(p2);
      }
    }
    scene.add(borderGroup);

    // Ambient Floating Star/Particle System
    const particleCount = 150;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePos[i] = (Math.random() - 0.5) * (gridSize * 3);
      particlePos[i + 1] = Math.random() * 15 + 1;
      particlePos[i + 2] = (Math.random() - 0.5) * (gridSize * 3);
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: skin.glowColor,
      size: 0.15,
      transparent: true,
      opacity: 0.6,
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    particleGroupRef.current = particlePoints;
    scene.add(particlePoints);

    // Resize Listener
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(mountRef.current);

    return () => {
      resizeObserver.disconnect();
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      if (rendererRef.current && rendererRef.current.domElement) {
        rendererRef.current.domElement.remove();
      }
    };
  }, [gridSize]);

  // Update Theme, Skin & Colors
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    scene.background = new THREE.Color(theme.skyColor);
    scene.fog = new THREE.FogExp2(theme.fogColor, 0.025);

    const headLight = scene.getObjectByName('headLight') as THREE.PointLight;
    if (headLight) {
      headLight.color.set(skin.glowColor);
    }
  }, [theme, skin]);

  // Render Loop & Camera Tracking with Smooth Mesh Interpolation
  useEffect(() => {
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      const scene = sceneRef.current;
      const camera = cameraRef.current;
      const renderer = rendererRef.current;

      if (!scene || !camera || !renderer) return;

      // 1. Rotate Food Mesh & Particle Rings
      if (foodMeshRef.current) {
        foodMeshRef.current.rotation.y += 0.03;
        foodMeshRef.current.position.y = Math.sin(Date.now() * 0.005) * 0.15 + 0.3;
      }

      // 2. Animate Ambient Particles
      if (particleGroupRef.current) {
        particleGroupRef.current.rotation.y += 0.001;
      }

      const targets = snakeTargetsRef.current;
      const dir = directionRef.current;
      const meshes = snakeMeshesRef.current;

      // 3. Smoothly Interpolate Snake Segment Positions
      targets.forEach((target, i) => {
        const mesh = meshes[i];
        if (!mesh) return;

        const lerpSpeed = 0.28; // Butter smooth glide
        mesh.position.x += (target.x - mesh.position.x) * lerpSpeed;
        mesh.position.y += (target.y - mesh.position.y) * lerpSpeed;
        mesh.position.z += (target.z - mesh.position.z) * lerpSpeed;
      });

      // 4. Smoothly Rotate Snake Head to Face Movement Direction
      const headMesh = meshes[0];
      if (headMesh) {
        const targetAngle = Math.atan2(dir.x, dir.z);
        let diff = targetAngle - headMesh.rotation.y;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        headMesh.rotation.y += diff * 0.3;
      }

      // 5. Camera Tracking: Follow Interpolated Snake Head Smoothly
      if (headMesh) {
        const dirX = dir.x || 1;
        const dirZ = dir.z || 0;

        const camDistance = 8.5;
        const camHeight = 5.5;

        const targetCamX = headMesh.position.x - dirX * camDistance;
        const targetCamY = headMesh.position.y + camHeight;
        const targetCamZ = headMesh.position.z - dirZ * camDistance;

        // Smooth Lerp Camera Position
        const lerpFactor = 0.12 * (settingsRef.current.sensitivity || 1.0);
        camera.position.x += (targetCamX - camera.position.x) * lerpFactor;
        camera.position.y += (targetCamY - camera.position.y) * lerpFactor;
        camera.position.z += (targetCamZ - camera.position.z) * lerpFactor;

        // Camera looks towards snake head + slight forward lead
        const lookTarget = new THREE.Vector3(
          headMesh.position.x + dirX * 1.8,
          headMesh.position.y + 0.4,
          headMesh.position.z + dirZ * 1.8
        );
        camera.lookAt(lookTarget);

        // Position Head Light
        const headLight = scene.getObjectByName('headLight') as THREE.PointLight;
        if (headLight) {
          headLight.position.set(headMesh.position.x, headMesh.position.y + 1, headMesh.position.z);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  // Sync Snake 3D Meshes (Mesh Pool Management)
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const currentMeshes = snakeMeshesRef.current;
    const targetLength = snake.length;

    // Helper to create head mesh
    const createHeadMesh = () => {
      const headGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
      const headMat = new THREE.MeshStandardMaterial({
        color: skin.headColor,
        roughness: skin.roughness,
        metalness: skin.metalness,
        emissive: skin.glowColor,
        emissiveIntensity: 0.3,
      });
      const mesh = new THREE.Mesh(headGeo, headMat);

      const eyeGeo = new THREE.SphereGeometry(0.12, 8, 8);
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const pupilMat = new THREE.MeshBasicMaterial({ color: 0x000000 });

      const eyeLeft = new THREE.Mesh(eyeGeo, eyeMat);
      eyeLeft.position.set(-0.25, 0.2, 0.42);
      const pupilLeft = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), pupilMat);
      pupilLeft.position.set(-0.25, 0.2, 0.52);

      const eyeRight = new THREE.Mesh(eyeGeo, eyeMat);
      eyeRight.position.set(0.25, 0.2, 0.42);
      const pupilRight = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), pupilMat);
      pupilRight.position.set(0.25, 0.2, 0.52);

      mesh.add(eyeLeft);
      mesh.add(pupilLeft);
      mesh.add(eyeRight);
      mesh.add(pupilRight);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // Helper to create body mesh
    const createBodyMesh = (idx: number) => {
      const bodyGeo = new THREE.SphereGeometry(0.42, 16, 16);
      const bodyMat = new THREE.MeshStandardMaterial({
        color: skin.bodyColor,
        roughness: skin.roughness,
        metalness: skin.metalness,
      });
      const mesh = new THREE.Mesh(bodyGeo, bodyMat);
      const scale = Math.max(0.65, 1.0 - (idx / targetLength) * 0.35);
      mesh.scale.set(scale, scale, scale);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // If game state is reset or skin changed, full rebuild
    if (currentMeshes.length === 0 || gameState === 'MENU') {
      currentMeshes.forEach((m) => scene.remove(m));
      snakeMeshesRef.current = [];

      snake.forEach((seg, idx) => {
        const mesh = idx === 0 ? createHeadMesh() : createBodyMesh(idx);
        mesh.position.set(seg.x, seg.y, seg.z);
        scene.add(mesh);
        snakeMeshesRef.current.push(mesh);
      });
      return;
    }

    // Add new segment if grown
    while (snakeMeshesRef.current.length < targetLength) {
      const idx = snakeMeshesRef.current.length;
      const seg = snake[idx] || snake[snake.length - 1];
      const mesh = createBodyMesh(idx);
      mesh.position.set(seg.x, seg.y, seg.z);
      scene.add(mesh);
      snakeMeshesRef.current.push(mesh);
    }

    // Remove segments if shrunk
    while (snakeMeshesRef.current.length > targetLength) {
      const mesh = snakeMeshesRef.current.pop();
      if (mesh) scene.remove(mesh);
    }
  }, [snake.length, skin, gameState]);

  // Sync Food 3D Mesh
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    if (foodMeshRef.current) {
      scene.remove(foodMeshRef.current);
      foodMeshRef.current = null;
    }

    if (!food) return;

    const foodGroup = new THREE.Group();
    const foodColor = food.color || theme.foodColor;

    // Diamond / Gem Geometry
    const gemGeo = new THREE.OctahedronGeometry(0.45);
    const gemMat = new THREE.MeshStandardMaterial({
      color: foodColor,
      emissive: foodColor,
      emissiveIntensity: 0.6,
      roughness: 0.1,
      metalness: 0.9,
    });
    const gemMesh = new THREE.Mesh(gemGeo, gemMat);
    gemMesh.castShadow = true;
    foodGroup.add(gemMesh);

    // Glowing Outer Ring
    const ringGeo = new THREE.TorusGeometry(0.6, 0.03, 12, 24);
    const ringMat = new THREE.MeshBasicMaterial({ color: foodColor, wireframe: true });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 3;
    foodGroup.add(ringMesh);

    foodGroup.position.set(food.position.x, 0.3, food.position.z);
    scene.add(foodGroup);
    foodMeshRef.current = foodGroup;
  }, [food, theme]);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-full min-h-[350px] overflow-hidden select-none bg-slate-950"
    />
  );
};
