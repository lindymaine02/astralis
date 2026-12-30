import React, { useEffect, useImperativeHandle, useRef } from 'react';
import { SpatialIndex } from '../engine/SpatialIndex';
import type {
  CameraState,
  CelestialEdge,
  CelestialNode,
  LodTelemetry,
  ResearchConfig
} from '../types/universe';

export interface UniverseCanvasHandle {
  flyTo: (x: number, y: number, scale: number) => void;
  resetView: () => void;
  zoomBy: (factor: number) => void;
  getCamera: () => CameraState;
}

interface UniverseCanvasProps {
  nodes: CelestialNode[];
  edges: CelestialEdge[];
  selectedNodeId: string | null;
  highlightedNodeIds: Set<string>;
  collapsedIds: Set<string>;
  config: ResearchConfig;
  onSelectNode: (node: CelestialNode | null) => void;
  onDoubleClickNode: (node: CelestialNode) => void;
  onTelemetry?: (telemetry: LodTelemetry) => void;
}

interface BgStar {
  x: number;
  y: number;
  size: number;
  alpha: number;
  layer: number; // 0..3 parallax depth
  phase: number;
  hue: string;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

const MIN_SCALE = 0.14;
const MAX_SCALE = 3.8;
const OVERVIEW_CAMERA: CameraState = { x: 20, y: 120, scale: 0.24 };

function createStarfield(count = 480): BgStar[] {
  let s = 918273;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const hues = ['#dbeafe', '#e0e7ff', '#cffafe', '#fef3c7', '#f1f5f9'];
  const stars: BgStar[] = [];
  for (let i = 0; i < count; i++) {
    const layer = i % 4;
    stars.push({
      x: rand(),
      y: rand(),
      size: 0.45 + rand() * (0.9 + layer * 0.35),
      alpha: 0.14 + rand() * (0.35 + layer * 0.12),
      layer,
      phase: rand() * Math.PI * 2,
      hue: hues[Math.floor(rand() * hues.length)]
    });
  }
  return stars;
}

function getLodTier(scale: number): LodTelemetry['lodTier'] {
  if (scale < 0.28) return 'MACRO';
  if (scale < 0.72) return 'SECTOR';
  if (scale < 1.55) return 'SYSTEM';
  return 'DEEP';
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r},${g},${b},${alpha})`;
}

export const UniverseCanvas = React.forwardRef<UniverseCanvasHandle, UniverseCanvasProps>(
  function UniverseCanvas(
    {
      nodes,
      edges,
      selectedNodeId,
      highlightedNodeIds,
      collapsedIds,
      config,
      onSelectNode,
      onDoubleClickNode,
      onTelemetry
    },
    ref
  ) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const spatialRef = useRef(new SpatialIndex(260));
    const starfieldRef = useRef<BgStar[]>(createStarfield(480));
    const pointerNormRef = useRef({ targetX: 0, targetY: 0, x: 0, y: 0 });
    const selectionPulseRef = useRef<{ id: string | null; at: number }>({ id: null, at: 0 });
    const shootingStarRef = useRef<ShootingStar | null>(null);
    const nextMeteorAtRef = useRef<number>(performance.now() + 5500);

    // Mutable refs for 60fps animation loop without React re-render overhead
    const nodesRef = useRef(nodes);
    const edgesRef = useRef(edges);
    const nodeMapRef = useRef(new Map<string, CelestialNode>());
    const childCountMapRef = useRef(new Map<string, number>());
    const selectedIdRef = useRef(selectedNodeId);
    const highlightedRef = useRef(highlightedNodeIds);
    const collapsedRef = useRef(collapsedIds);
    const configRef = useRef(config);
    const hoveredIdRef = useRef<string | null>(null);

    const cameraRef = useRef<CameraState>({ ...OVERVIEW_CAMERA });
    const targetCamRef = useRef<CameraState | null>(null);
    const onSelectRef = useRef(onSelectNode);
    const onDblClickRef = useRef(onDoubleClickNode);
    const onTelemetryRef = useRef(onTelemetry);

    useEffect(() => {
      onSelectRef.current = onSelectNode;
      onDblClickRef.current = onDoubleClickNode;
      onTelemetryRef.current = onTelemetry;
    }, [onSelectNode, onDoubleClickNode, onTelemetry]);

    useEffect(() => {
      nodesRef.current = nodes;
      const map = new Map<string, CelestialNode>();
      const counts = new Map<string, number>();
      for (const n of nodes) {
        map.set(n.id, n);
        if (n.parentId) {
          counts.set(n.parentId, (counts.get(n.parentId) ?? 0) + 1);
        }
      }
      nodeMapRef.current = map;
      childCountMapRef.current = counts;
      spatialRef.current.rebuild(nodes);
    }, [nodes]);

    useEffect(() => {
      edgesRef.current = edges;
    }, [edges]);

    useEffect(() => {
      if (selectedNodeId && selectedNodeId !== selectedIdRef.current) {
        selectionPulseRef.current = { id: selectedNodeId, at: performance.now() };
      }
      selectedIdRef.current = selectedNodeId;
    }, [selectedNodeId]);

    useEffect(() => {
      highlightedRef.current = highlightedNodeIds;
    }, [highlightedNodeIds]);

    useEffect(() => {
      collapsedRef.current = collapsedIds;
    }, [collapsedIds]);

    useEffect(() => {
      configRef.current = config;
    }, [config]);

    useImperativeHandle(ref, () => ({
      flyTo(x: number, y: number, scale: number) {
        const clamped = Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
        if (configRef.current.reducedMotion) {
          cameraRef.current = { x, y, scale: clamped };
          targetCamRef.current = null;
        } else {
          targetCamRef.current = { x, y, scale: clamped };
        }
      },
      resetView() {
        const canvas = canvasRef.current;
        const fitScale = canvas && canvas.clientWidth < 768 ? 0.16 : 0.24;
        if (configRef.current.reducedMotion) {
          cameraRef.current = { x: 20, y: 120, scale: fitScale };
          targetCamRef.current = null;
        } else {
          targetCamRef.current = { x: 20, y: 120, scale: fitScale };
        }
      },
      zoomBy(factor: number) {
        const base = targetCamRef.current ?? cameraRef.current;
        const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, base.scale * factor));
        if (configRef.current.reducedMotion) {
          cameraRef.current = { ...base, scale: nextScale };
          targetCamRef.current = null;
        } else {
          targetCamRef.current = { ...base, scale: nextScale };
        }
      },
      getCamera() {
        return { ...cameraRef.current };
      }
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      // Fit initial scale nicely on smaller screens
      if (canvas.clientWidth < 768) {
        cameraRef.current = { x: 20, y: 120, scale: 0.16 };
      }

      const isHiddenByCollapse = (node: CelestialNode): boolean => {
        let cur = node.parentId;
        const collapsed = collapsedRef.current;
        const map = nodeMapRef.current;
        let guard = 0;
        while (cur && guard < 6) {
          if (collapsed.has(cur)) return true;
          cur = map.get(cur)?.parentId ?? null;
          guard++;
        }
        return false;
      };

      const isVisibleAtScale = (node: CelestialNode, scale: number): boolean => {
        if (isHiddenByCollapse(node)) return false;
        if (node.id === selectedIdRef.current || highlightedRef.current.has(node.id)) return true;
        if (node.type === 'galaxy') return true;
        if (node.type === 'solar_system' || node.type === 'star') {
          if (!node.isProcedural) return true;
          return scale >= 0.24;
        }
        if (node.type === 'planet') {
          if (!node.isProcedural) return scale >= 0.34;
          return scale >= 0.56;
        }
        // moon
        if (!node.isProcedural) return scale >= 0.85;
        return scale >= 1.28;
      };

      // Foreground parallax smoothly fades to 0 as you zoom in so max-zoom selection is rock-steady
      const getWorldParallaxOffset = (scale: number) => {
        const pNorm = pointerNormRef.current;
        const factor = Math.max(0, Math.min(1, 1 - (scale - 0.32) / 1.0));
        return {
          ox: -pNorm.x * 10 * factor,
          oy: -pNorm.y * 8 * factor
        };
      };

      const screenToWorld = (sx: number, sy: number) => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        const cam = cameraRef.current;
        const { ox, oy } = getWorldParallaxOffset(cam.scale);
        return {
          x: (sx - (w * 0.5 + ox)) / cam.scale + cam.x,
          y: (sy - (h * 0.5 + oy)) / cam.scale + cam.y
        };
      };

      // Pointer & multi-touch state
      const activePointers = new Map<number, { x: number; y: number }>();
      let isDragging = false;
      let dragMoved = false;
      let downPointerX = 0;
      let downPointerY = 0;
      let lastPointerX = 0;
      let lastPointerY = 0;
      let pinchStartDist = 0;
      let pinchStartScale = 1;
      let lastTapTime = 0;
      let lastTapNodeId: string | null = null;

      const onPointerDown = (e: PointerEvent) => {
        canvas.setPointerCapture(e.pointerId);
        activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        targetCamRef.current = null;

        if (activePointers.size === 1) {
          isDragging = true;
          dragMoved = false;
          downPointerX = e.clientX;
          downPointerY = e.clientY;
          lastPointerX = e.clientX;
          lastPointerY = e.clientY;
        } else if (activePointers.size === 2) {
          isDragging = false;
          const pts = Array.from(activePointers.values());
          pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
          pinchStartScale = cameraRef.current.scale;
        }
      };

      const onPointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;

        // Smooth normalized pointer coordinates (-1..1) for multi-depth parallax
        if (rect.width > 0 && rect.height > 0) {
          pointerNormRef.current.targetX = (sx / rect.width - 0.5) * 2;
          pointerNormRef.current.targetY = (sy / rect.height - 0.5) * 2;
        }

        if (activePointers.has(e.pointerId)) {
          activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        if (activePointers.size === 2) {
          const pts = Array.from(activePointers.values());
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
          const midX = (pts[0].x + pts[1].x) * 0.5 - rect.left;
          const midY = (pts[0].y + pts[1].y) * 0.5 - rect.top;
          const before = screenToWorld(midX, midY);
          const nextScale = Math.max(
            MIN_SCALE,
            Math.min(MAX_SCALE, pinchStartScale * (dist / pinchStartDist))
          );
          cameraRef.current.scale = nextScale;
          const after = screenToWorld(midX, midY);
          cameraRef.current.x += before.x - after.x;
          cameraRef.current.y += before.y - after.y;
          dragMoved = true;
          return;
        }

        if (isDragging && activePointers.size === 1) {
          const totalMove = Math.hypot(e.clientX - downPointerX, e.clientY - downPointerY);
          const slop = e.pointerType === 'touch' ? 10 : 6;
          // Generous click/tap slop so natural micro-movement while tapping at max zoom never cancels selection
          if (totalMove > slop) {
            dragMoved = true;
            const dx = e.clientX - lastPointerX;
            const dy = e.clientY - lastPointerY;
            cameraRef.current.x -= dx / cameraRef.current.scale;
            cameraRef.current.y -= dy / cameraRef.current.scale;
            canvas.style.cursor = 'grabbing';
          }
          lastPointerX = e.clientX;
          lastPointerY = e.clientY;
          return;
        }

        // Hover hit-test on desktop pointers
        if (e.pointerType === 'mouse') {
          const world = screenToWorld(sx, sy);
          const hit = spatialRef.current.hitTest(
            world.x,
            world.y,
            cameraRef.current.scale,
            (n) => isVisibleAtScale(n, cameraRef.current.scale)
          );
          hoveredIdRef.current = hit?.id ?? null;
          canvas.style.cursor = hit ? 'pointer' : 'grab';
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        const wasSingle = activePointers.size === 1;
        activePointers.delete(e.pointerId);
        if (activePointers.size === 0) {
          isDragging = false;
          canvas.style.cursor = hoveredIdRef.current ? 'pointer' : 'grab';
        }

        if (wasSingle && !dragMoved) {
          const rect = canvas.getBoundingClientRect();
          const world = screenToWorld(e.clientX - rect.left, e.clientY - rect.top);
          const hit = spatialRef.current.hitTest(
            world.x,
            world.y,
            cameraRef.current.scale,
            (n) => isVisibleAtScale(n, cameraRef.current.scale)
          );
          const now = performance.now();
          if (hit) {
            if (lastTapNodeId === hit.id && now - lastTapTime < 340) {
              onDblClickRef.current(hit);
              lastTapNodeId = null;
            } else {
              onSelectRef.current(hit);
              lastTapNodeId = hit.id;
              lastTapTime = now;
            }
          } else {
            onSelectRef.current(null);
            lastTapNodeId = null;
          }
        }
      };

      const onWheel = (e: WheelEvent) => {
        e.preventDefault();
        targetCamRef.current = null;
        const rect = canvas.getBoundingClientRect();
        const sx = e.clientX - rect.left;
        const sy = e.clientY - rect.top;
        const before = screenToWorld(sx, sy);
        const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
        cameraRef.current.scale = Math.max(
          MIN_SCALE,
          Math.min(MAX_SCALE, cameraRef.current.scale * factor)
        );
        const after = screenToWorld(sx, sy);
        cameraRef.current.x += before.x - after.x;
        cameraRef.current.y += before.y - after.y;
      };

      canvas.addEventListener('pointerdown', onPointerDown);
      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerup', onPointerUp);
      canvas.addEventListener('pointercancel', onPointerUp);
      canvas.addEventListener('wheel', onWheel, { passive: false });

      let rafId = 0;
      let lastFrameTime = performance.now();
      let fpsFrames = 0;
      let fpsTimer = lastFrameTime;
      let currentFps = 60;

      const render = (now: number) => {
        rafId = requestAnimationFrame(render);
        const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
        lastFrameTime = now;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (width === 0 || height === 0) return;

        if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
          canvas.width = Math.floor(width * dpr);
          canvas.height = Math.floor(height * dpr);
        }

        // Smooth camera interpolation
        const target = targetCamRef.current;
        if (target) {
          const ease = 1 - Math.pow(0.0012, dt);
          cameraRef.current.x += (target.x - cameraRef.current.x) * ease;
          cameraRef.current.y += (target.y - cameraRef.current.y) * ease;
          cameraRef.current.scale += (target.scale - cameraRef.current.scale) * ease;
          if (
            Math.abs(target.x - cameraRef.current.x) < 0.8 &&
            Math.abs(target.y - cameraRef.current.y) < 0.8 &&
            Math.abs(target.scale - cameraRef.current.scale) < 0.002
          ) {
            cameraRef.current = { ...target };
            targetCamRef.current = null;
          }
        }

        const cam = cameraRef.current;
        const cfg = configRef.current;
        const animateAmbient = cfg.ambientMotion && !cfg.reducedMotion;
        const tSec = now * 0.001;

        // Smoothly damp pointer parallax coordinates
        const pNorm = pointerNormRef.current;
        if (animateAmbient) {
          const pEase = 1 - Math.pow(0.02, dt);
          pNorm.x += (pNorm.targetX - pNorm.x) * pEase;
          pNorm.y += (pNorm.targetY - pNorm.y) * pEase;
        } else {
          pNorm.x = 0;
          pNorm.y = 0;
        }

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        // 1. Deep Obsidian & Dark Navy Cosmic Backdrop with Subtle Parallax Shift
        const bgShiftX = pNorm.x * -24;
        const bgShiftY = pNorm.y * -18;
        const bgGrad = ctx.createRadialGradient(
          width * 0.5 + bgShiftX,
          height * 0.45 + bgShiftY,
          width * 0.05,
          width * 0.5,
          height * 0.5,
          Math.max(width, height) * 0.85
        );
        bgGrad.addColorStop(0, '#091228');
        bgGrad.addColorStop(0.55, '#040814');
        bgGrad.addColorStop(1, '#02040a');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, width, height);

        // 1b. Distant Atmospheric Cosmic Dust Ribbons (deep parallax layer)
        const dustOffsetX = pNorm.x * -36 - cam.x * 0.02;
        const dustOffsetY = pNorm.y * -26 - cam.y * 0.02;
        const dust1 = ctx.createRadialGradient(
          width * 0.24 + dustOffsetX,
          height * 0.3 + dustOffsetY,
          10,
          width * 0.24 + dustOffsetX,
          height * 0.3 + dustOffsetY,
          width * 0.42
        );
        dust1.addColorStop(0, 'rgba(59, 130, 246, 0.065)');
        dust1.addColorStop(0.6, 'rgba(139, 92, 246, 0.025)');
        dust1.addColorStop(1, 'rgba(2, 4, 10, 0)');
        ctx.fillStyle = dust1;
        ctx.fillRect(0, 0, width, height);

        const dust2 = ctx.createRadialGradient(
          width * 0.78 - dustOffsetX * 0.7,
          height * 0.72 - dustOffsetY * 0.7,
          10,
          width * 0.78 - dustOffsetX * 0.7,
          height * 0.72 - dustOffsetY * 0.7,
          width * 0.38
        );
        dust2.addColorStop(0, 'rgba(34, 211, 238, 0.05)');
        dust2.addColorStop(0.6, 'rgba(99, 102, 241, 0.02)');
        dust2.addColorStop(1, 'rgba(2, 4, 10, 0)');
        ctx.fillStyle = dust2;
        ctx.fillRect(0, 0, width, height);

        // 2. 4-Layer Camera + Pointer Parallax Starfield
        const stars = starfieldRef.current;
        for (let i = 0; i < stars.length; i++) {
          const st = stars[i];
          const camParallax = 0.025 + st.layer * 0.032;
          const ptrParallax = 8 + st.layer * 14;
          const drift = animateAmbient ? tSec * (1.1 + st.layer * 0.55) : 0;
          const sx = ((st.x * width - cam.x * camParallax - pNorm.x * ptrParallax + drift) % width + width) % width;
          const sy = ((st.y * height - cam.y * camParallax - pNorm.y * ptrParallax) % height + height) % height;
          const twinkle = animateAmbient ? 0.68 + 0.32 * Math.sin(tSec * (1.2 + st.layer * 0.3) + st.phase) : 0.88;
          ctx.globalAlpha = st.alpha * twinkle;
          ctx.fillStyle = st.hue;
          ctx.beginPath();
          ctx.arc(sx, sy, st.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // 2b. Rare Subtle Deep-Space Shooting Star
        if (animateAmbient) {
          if (!shootingStarRef.current && now >= nextMeteorAtRef.current) {
            const startX = width * (0.15 + Math.random() * 0.7);
            const startY = height * (0.08 + Math.random() * 0.35);
            const angle = Math.PI * (0.15 + Math.random() * 0.22);
            const speed = 520 + Math.random() * 260;
            shootingStarRef.current = {
              x: startX,
              y: startY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              life: 0,
              maxLife: 0.75 + Math.random() * 0.35
            };
            nextMeteorAtRef.current = now + 7500 + Math.random() * 6500;
          }
          const meteor = shootingStarRef.current;
          if (meteor) {
            meteor.life += dt;
            meteor.x += meteor.vx * dt;
            meteor.y += meteor.vy * dt;
            const prog = meteor.life / meteor.maxLife;
            if (prog >= 1) {
              shootingStarRef.current = null;
            } else {
              const fade = Math.sin(prog * Math.PI);
              const tailX = meteor.x - meteor.vx * 0.11;
              const tailY = meteor.y - meteor.vy * 0.11;
              const mGrad = ctx.createLinearGradient(meteor.x, meteor.y, tailX, tailY);
              mGrad.addColorStop(0, `rgba(224, 242, 254, ${0.75 * fade})`);
              mGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
              ctx.strokeStyle = mGrad;
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.moveTo(meteor.x, meteor.y);
              ctx.lineTo(tailX, tailY);
              ctx.stroke();
            }
          }
        } else {
          shootingStarRef.current = null;
        }

        // World Transform (foreground parallax smoothly settles to 0 at high zoom for precision selection)
        const { ox: worldOx, oy: worldOy } = getWorldParallaxOffset(cam.scale);
        ctx.save();
        ctx.translate(width * 0.5 + worldOx, height * 0.5 + worldOy);
        ctx.scale(cam.scale, cam.scale);
        ctx.translate(-cam.x, -cam.y);

        const halfW = (width * 0.5) / cam.scale + 260;
        const halfH = (height * 0.5) / cam.scale + 260;
        const minX = cam.x - halfW;
        const maxX = cam.x + halfW;
        const minY = cam.y - halfH;
        const maxY = cam.y + halfH;

        const allNodes = nodesRef.current;
        const nodeMap = nodeMapRef.current;
        const selectedId = selectedIdRef.current;
        const hoveredId = hoveredIdRef.current;
        const highlighted = highlightedRef.current;
        const collapsed = collapsedRef.current;

        // 3. Galaxy Nebula Atmospheric Clouds (always drawn cleanly for visible galaxies)
        for (let i = 0; i < allNodes.length; i++) {
          const n = allNodes[i];
          if (n.type !== 'galaxy') continue;
          const nebRadius = 720;
          if (
            n.x + nebRadius < minX ||
            n.x - nebRadius > maxX ||
            n.y + nebRadius < minY ||
            n.y - nebRadius > maxY
          ) {
            continue;
          }
          const pulse = animateAmbient ? 1 + 0.025 * Math.sin(tSec * 0.55 + n.x * 0.002) : 1;
          const r = nebRadius * pulse;
          const grad = ctx.createRadialGradient(n.x, n.y, 18, n.x, n.y, r);
          grad.addColorStop(0, hexToRgba(n.glowColor, 0.16));
          grad.addColorStop(0.32, hexToRgba(n.color, 0.075));
          grad.addColorStop(0.68, hexToRgba(n.glowColor, 0.024));
          grad.addColorStop(1, 'rgba(3,5,12,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
          ctx.fill();

          // Subtle slowly rotating galaxy spiral dust rings
          if (cfg.showOrbits) {
            const rot = animateAmbient ? tSec * 0.035 : 0;
            ctx.save();
            ctx.translate(n.x, n.y);
            ctx.rotate(rot);
            ctx.strokeStyle = hexToRgba(n.color, 0.12);
            ctx.lineWidth = 1.2 / cam.scale;
            ctx.setLineDash([12 / cam.scale, 16 / cam.scale]);
            ctx.beginPath();
            ctx.arc(0, 0, 310, 0, Math.PI * 2);
            ctx.stroke();
            ctx.rotate(-rot * 1.8);
            ctx.strokeStyle = hexToRgba(n.glowColor, 0.07);
            ctx.setLineDash([5 / cam.scale, 22 / cam.scale]);
            ctx.beginPath();
            ctx.arc(0, 0, 440, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.restore();
          }
        }

        // Spatial query for visible nodes in frustum
        const queried = spatialRef.current.queryRect(minX, minY, maxX, maxY);
        const visibleSet = new Set<string>();
        const visibleNodes: CelestialNode[] = [];
        for (let i = 0; i < queried.length; i++) {
          const n = queried[i];
          if (isVisibleAtScale(n, cam.scale)) {
            visibleSet.add(n.id);
            visibleNodes.push(n);
          }
        }

        // 4. Orbital Rings around visible Solar Systems & Planets
        if (cfg.showOrbits && cam.scale >= 0.34) {
          ctx.lineWidth = Math.max(0.6 / cam.scale, 0.55);
          for (let i = 0; i < visibleNodes.length; i++) {
            const n = visibleNodes[i];
            if (n.type !== 'solar_system' && n.type !== 'planet') continue;
            if (collapsed.has(n.id)) continue;
            if ((childCountMapRef.current.get(n.id) ?? 0) === 0) continue;
            if (n.isProcedural && cam.scale < 0.72) continue;

            const ringR = n.type === 'solar_system' ? (n.isProcedural ? 74 : 114) : 42;
            ctx.strokeStyle = hexToRgba(n.color, n.type === 'solar_system' ? 0.14 : 0.1);
            ctx.beginPath();
            ctx.arc(n.x, n.y, ringR, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // 5. Luminous Connection Lines & Cross-Galaxy Filaments
        const allEdges = edgesRef.current;
        for (let i = 0; i < allEdges.length; i++) {
          const edge = allEdges[i];
          if (edge.kind === 'cross_galaxy' && !cfg.showCrossLinks) continue;
          const src = nodeMap.get(edge.source);
          const dst = nodeMap.get(edge.target);
          if (!src || !dst) continue;

          const isFocusEdge =
            edge.source === selectedId ||
            edge.target === selectedId ||
            edge.source === hoveredId ||
            edge.target === hoveredId;

          if (!isFocusEdge) {
            if (edge.kind === 'orbital') {
              if (!visibleSet.has(edge.source) && !visibleSet.has(edge.target)) continue;
              if (dst.isProcedural && cam.scale < 0.55) continue;
            } else {
              // Cross-galaxy links stay subtly visible at macro/sector zooms
              if (
                Math.max(src.x, dst.x) < minX ||
                Math.min(src.x, dst.x) > maxX ||
                Math.max(src.y, dst.y) < minY ||
                Math.min(src.y, dst.y) > maxY
              ) {
                continue;
              }
              if (src.isProcedural && dst.isProcedural && cam.scale < 0.42) continue;
            }
          }

          if (isHiddenByCollapse(src) || isHiddenByCollapse(dst)) continue;

          // Birth tether animation for newly expanded edges
          let drawProgress = 1;
          if (edge.bornAt && !cfg.reducedMotion) {
            const age = (now - edge.bornAt) / 950;
            if (age < 1) drawProgress = Math.max(0.05, Math.min(1, age));
          }

          ctx.beginPath();
          if (edge.kind === 'cross_galaxy') {
            const mx = (src.x + dst.x) * 0.5;
            const my = (src.y + dst.y) * 0.5;
            const dx = dst.x - src.x;
            const dy = dst.y - src.y;
            const cx = mx - dy * 0.14;
            const cy = my + dx * 0.14;

            const tx = src.x + (dst.x - src.x) * drawProgress;
            const ty = src.y + (dst.y - src.y) * drawProgress;
            ctx.moveTo(src.x, src.y);
            if (drawProgress < 1) {
              ctx.lineTo(tx, ty);
            } else {
              ctx.quadraticCurveTo(cx, cy, dst.x, dst.y);
            }

            if (isFocusEdge) {
              ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
              ctx.lineWidth = 2.0 / cam.scale;
            } else {
              ctx.strokeStyle =
                edge.bornAt && now - edge.bornAt < 4000
                  ? 'rgba(251, 191, 36, 0.65)'
                  : `rgba(147, 197, 253, ${cam.scale < 0.32 ? 0.2 : 0.14})`;
              ctx.lineWidth = (cam.scale < 0.32 ? 1.15 : 0.95) / cam.scale;
            }
            ctx.stroke();

            // Luminous traveling photon pulse along cross-galaxy filaments
            if (animateAmbient && drawProgress >= 1 && (isFocusEdge || (!src.isProcedural && !dst.isProcedural))) {
              const u = (tSec * (isFocusEdge ? 0.28 : 0.14) + i * 0.19) % 1;
              const inv = 1 - u;
              const px = inv * inv * src.x + 2 * inv * u * cx + u * u * dst.x;
              const py = inv * inv * src.y + 2 * inv * u * cy + u * u * dst.y;
              const pRadius = (isFocusEdge ? 3.2 : 2.1) / cam.scale;
              ctx.fillStyle = isFocusEdge ? 'rgba(254, 240, 138, 0.92)' : 'rgba(125, 211, 252, 0.68)';
              ctx.beginPath();
              ctx.arc(px, py, pRadius, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            ctx.moveTo(src.x, src.y);
            ctx.lineTo(
              src.x + (dst.x - src.x) * drawProgress,
              src.y + (dst.y - src.y) * drawProgress
            );
            ctx.strokeStyle = isFocusEdge
              ? hexToRgba(dst.color, 0.72)
              : hexToRgba(dst.color, dst.isProcedural ? 0.12 : 0.22);
            ctx.lineWidth = (isFocusEdge ? 1.65 : 0.85) / cam.scale;
            ctx.stroke();
          }
        }

        // 5b. Directional Study Sequence Path (1 -> 2 -> 3) for the active/focused cluster
        if (selectedId) {
          const selNode = nodeMap.get(selectedId);
          const clusterParentId =
            selNode && (childCountMapRef.current.get(selNode.id) ?? 0) > 0
              ? selNode.id
              : selNode?.parentId ?? null;
          if (clusterParentId && !collapsed.has(clusterParentId)) {
            const orderedSiblings = visibleNodes
              .filter((n) => n.parentId === clusterParentId && typeof n.orderIndex === 'number')
              .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
              .slice(0, 12);
            if (orderedSiblings.length >= 2) {
              ctx.save();
              ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
              ctx.lineWidth = 1.35 / cam.scale;
              ctx.setLineDash([6 / cam.scale, 6 / cam.scale]);
              for (let k = 0; k < orderedSiblings.length - 1; k++) {
                const a = orderedSiblings[k];
                const b = orderedSiblings[k + 1];
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.stroke();

                // Tiny midpoint directional chevron
                const mx = (a.x + b.x) * 0.5;
                const my = (a.y + b.y) * 0.5;
                const ang = Math.atan2(b.y - a.y, b.x - a.x);
                const head = 5.5 / cam.scale;
                ctx.setLineDash([]);
                ctx.beginPath();
                ctx.moveTo(mx, my);
                ctx.lineTo(mx - Math.cos(ang - 0.5) * head, my - Math.sin(ang - 0.5) * head);
                ctx.moveTo(mx, my);
                ctx.lineTo(mx - Math.cos(ang + 0.5) * head, my - Math.sin(ang + 0.5) * head);
                ctx.stroke();
                ctx.setLineDash([6 / cam.scale, 6 / cam.scale]);
              }
              ctx.restore();
            }
          }
        }

        // 6. Celestial Nodes
        for (let i = 0; i < visibleNodes.length; i++) {
          const n = visibleNodes[i];
          const isSelected = n.id === selectedId;
          const isHovered = n.id === hoveredId;
          const isHighlighted = highlighted.has(n.id);

          // Birth shockwave animation for newly added topics
          let birthScale = 1;
          if (n.bornAt && !cfg.reducedMotion) {
            const age = (now - n.bornAt) / 1000;
            if (age < 1.8) {
              birthScale = Math.min(1, 0.35 + age * 1.4);
              const waveR = n.radius * (1.5 + age * 4.5);
              ctx.strokeStyle = hexToRgba('#fbbf24', Math.max(0, 0.75 * (1 - age / 1.8)));
              ctx.lineWidth = 2 / cam.scale;
              ctx.beginPath();
              ctx.arc(n.x, n.y, waveR, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          const r = n.radius * birthScale;

          // Subtle ambient glow halo
          const glowMult = isSelected ? 4.2 : isHovered || isHighlighted ? 3.4 : n.type === 'galaxy' ? 3.2 : 2.3;
          const glowAlpha = isSelected ? 0.55 : isHovered ? 0.42 : n.type === 'galaxy' ? 0.45 : n.isProcedural ? 0.18 : 0.3;
          const halo = ctx.createRadialGradient(n.x, n.y, r * 0.2, n.x, n.y, r * glowMult);
          halo.addColorStop(0, hexToRgba(n.glowColor, glowAlpha));
          halo.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(n.x, n.y, r * glowMult, 0, Math.PI * 2);
          ctx.fill();

          if (n.type === 'star') {
            // 4-point celestial star glyph
            const outer = r * 1.25;
            const inner = r * 0.38;
            ctx.fillStyle = '#fef3c7';
            ctx.beginPath();
            for (let p = 0; p < 8; p++) {
              const ang = (p * Math.PI) / 4;
              const rad = p % 2 === 0 ? outer : inner;
              const px = n.x + Math.cos(ang) * rad;
              const py = n.y + Math.sin(ang) * rad;
              if (p === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
          } else {
            // Core sphere with bright center
            const coreGrad = ctx.createRadialGradient(
              n.x - r * 0.25,
              n.y - r * 0.25,
              r * 0.1,
              n.x,
              n.y,
              r
            );
            coreGrad.addColorStop(0, '#f8fafc');
            coreGrad.addColorStop(0.42, n.color);
            coreGrad.addColorStop(1, hexToRgba(n.glowColor, 0.92));
            ctx.fillStyle = coreGrad;
            ctx.beginPath();
            ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
            ctx.fill();
          }

          // Selection / Highlight / Collapsed Ring + Expanding Ripple Wave
          if (isSelected || isHighlighted) {
            const pulse = animateAmbient ? 1 + 0.08 * Math.sin(tSec * 3.2) : 1;
            ctx.strokeStyle = isSelected ? '#7dd3fc' : '#fbbf24';
            ctx.lineWidth = (isSelected ? 2.2 : 1.6) / cam.scale;
            ctx.beginPath();
            ctx.arc(n.x, n.y, (r + 7 / cam.scale) * pulse, 0, Math.PI * 2);
            ctx.stroke();

            if (isSelected && !cfg.reducedMotion && selectionPulseRef.current.id === n.id) {
              const selAge = (now - selectionPulseRef.current.at) / 900;
              if (selAge >= 0 && selAge < 1) {
                const rippleR = r + (8 + selAge * 42) / cam.scale;
                ctx.strokeStyle = hexToRgba('#38bdf8', (1 - selAge) * 0.65);
                ctx.lineWidth = 1.6 / cam.scale;
                ctx.beginPath();
                ctx.arc(n.x, n.y, rippleR, 0, Math.PI * 2);
                ctx.stroke();
              }
            }
          } else if (isHovered) {
            // Beautiful rotating 4-arc celestial targeting reticle for crystal-clear selection feedback
            const retR = r + 8 / cam.scale;
            const retRot = animateAmbient ? tSec * 0.85 : 0;
            ctx.save();
            ctx.translate(n.x, n.y);
            ctx.rotate(retRot);
            ctx.strokeStyle = 'rgba(125, 211, 252, 0.88)';
            ctx.lineWidth = 1.6 / cam.scale;
            for (let a = 0; a < 4; a++) {
              const startA = a * (Math.PI / 2) + 0.22;
              const endA = startA + 0.72;
              ctx.beginPath();
              ctx.arc(0, 0, retR, startA, endA);
              ctx.stroke();
            }
            ctx.restore();
          }

          // Collapsed cluster "+N" badge
          if (collapsed.has(n.id)) {
            const hiddenCount = childCountMapRef.current.get(n.id) ?? 0;
            if (hiddenCount > 0) {
              const fontSize = Math.max(9.5, Math.min(12, 10.5)) / cam.scale;
              ctx.font = `600 ${fontSize}px Inter, system-ui, sans-serif`;
              ctx.fillStyle = '#fbbf24';
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.fillText(`+${hiddenCount}`, n.x + r + 5 / cam.scale, n.y - r * 0.6);
            }
          }

          // Numbered learning-order badge (1, 2, 1.1, 1.2...) on subtopics & branches
          if (n.orderPath && n.type !== 'galaxy') {
            const showOrderBadge =
              isSelected ||
              isHovered ||
              isHighlighted ||
              (!n.isProcedural && cam.scale >= 0.32) ||
              (n.isProcedural && n.type === 'solar_system' && cam.scale >= 0.58) ||
              (n.isProcedural && n.type === 'planet' && cam.scale >= 0.98) ||
              (n.type === 'moon' && cam.scale >= 1.55);

            if (showOrderBadge) {
              const badgeFont = 9.2 / cam.scale;
              ctx.font = `700 ${badgeFont}px Inter, system-ui, sans-serif`;
              const textW = ctx.measureText(n.orderPath).width;
              const padX = 4.2 / cam.scale;
              const pillH = 13.5 / cam.scale;
              const pillW = Math.max(pillH, textW + padX * 2);
              const bx = n.x + r * 0.65 + pillW * 0.35;
              const by = n.y - r * 0.72 - pillH * 0.25;

              ctx.fillStyle = isSelected ? 'rgba(14, 116, 144, 0.95)' : 'rgba(7, 13, 28, 0.9)';
              ctx.strokeStyle = isSelected
                ? 'rgba(125, 211, 252, 0.95)'
                : n.type === 'star'
                  ? 'rgba(251, 191, 36, 0.65)'
                  : 'rgba(125, 211, 252, 0.52)';
              ctx.lineWidth = 1 / cam.scale;
              ctx.beginPath();
              ctx.roundRect(bx - pillW * 0.5, by - pillH * 0.5, pillW, pillH, pillH * 0.5);
              ctx.fill();
              ctx.stroke();

              ctx.fillStyle = isSelected ? '#f8fafc' : '#bae6fd';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(n.orderPath, bx, by + 0.4 / cam.scale);
            }
          }
        }

        // 7. Crisp LOD Typography Labels
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        for (let i = 0; i < visibleNodes.length; i++) {
          const n = visibleNodes[i];
          const isSelected = n.id === selectedId;
          const isHovered = n.id === hoveredId;
          const isHighlighted = highlighted.has(n.id);

          let showLabel = isSelected || isHovered || isHighlighted;
          if (!showLabel) {
            if (n.type === 'galaxy') showLabel = true;
            else if ((n.type === 'solar_system' || n.type === 'star') && !n.isProcedural) {
              showLabel = cam.scale >= 0.25;
            } else if ((n.type === 'solar_system' || n.type === 'star') && n.isProcedural) {
              showLabel = cam.scale >= 0.56;
            } else if (n.type === 'planet' && !n.isProcedural) {
              showLabel = cam.scale >= 0.55;
            } else if (n.type === 'planet' && n.isProcedural) {
              showLabel = cam.scale >= 1.05;
            } else if (n.type === 'moon') {
              showLabel = cam.scale >= (n.isProcedural ? 1.85 : 1.25);
            }
          }
          if (!showLabel) continue;

          const basePx =
            n.type === 'galaxy' ? 14.5 :
            n.type === 'solar_system' ? 12 :
            n.type === 'star' ? 11.5 :
            n.type === 'planet' ? 10.5 : 9.5;
          const fontPx = basePx / cam.scale;
          const weight = n.type === 'galaxy' || isSelected ? 600 : 500;
          ctx.font = `${weight} ${fontPx}px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;

          const labelY = n.y + n.radius + 7 / cam.scale;
          ctx.fillStyle = isSelected
            ? '#f8fafc'
            : n.type === 'galaxy'
              ? 'rgba(241, 245, 249, 0.94)'
              : n.type === 'star'
                ? 'rgba(254, 243, 199, 0.9)'
                : 'rgba(203, 213, 225, 0.84)';
          ctx.shadowColor = 'rgba(2, 4, 12, 0.95)';
          ctx.shadowBlur = 8;
          ctx.fillText(n.name, n.x, labelY);
          ctx.shadowBlur = 0;
        }

        ctx.restore();

        // 8. Crisp Screen-Space Magnetic Target Readout Pill for Hovered Node
        if (hoveredId && hoveredId !== selectedId) {
          const hov = nodeMap.get(hoveredId);
          if (hov && visibleSet.has(hov.id)) {
            const hx = (hov.x - cam.x) * cam.scale + width * 0.5 + worldOx;
            const hy = (hov.y - cam.y) * cam.scale + height * 0.5 + worldOy;
            const pillY = Math.max(118, hy - hov.radius * cam.scale - 26);
            const prefix = hov.orderPath ? `#${hov.orderPath} · ` : '';
            const tierStr = hov.type.replace('_', ' ');
            const text = `${prefix}${hov.name}  ·  ${tierStr}`;
            ctx.font = '500 11.5px Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            const tw = ctx.measureText(text).width;
            const pw = tw + 22;
            const ph = 25;
            const px = Math.max(14, Math.min(width - pw - 14, hx - pw * 0.5));
            const py = pillY - ph * 0.5;

            ctx.save();
            ctx.fillStyle = 'rgba(7, 13, 28, 0.9)';
            ctx.strokeStyle = 'rgba(125, 211, 252, 0.52)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(px, py, pw, ph, 12.5);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#e0f2fe';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(text, px + pw * 0.5, py + ph * 0.5 + 0.5);
            ctx.restore();
          }
        }

        // Telemetry reporting (~2Hz)
        fpsFrames++;
        if (now - fpsTimer >= 500) {
          currentFps = Math.round((fpsFrames * 1000) / (now - fpsTimer));
          fpsFrames = 0;
          fpsTimer = now;
          onTelemetryRef.current?.({
            fps: currentFps,
            totalNodes: allNodes.length,
            visibleNodes: visibleNodes.length,
            lodTier: getLodTier(cam.scale),
            scale: cam.scale
          });
        }
      };

      rafId = requestAnimationFrame(render);

      return () => {
        cancelAnimationFrame(rafId);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerUp);
        canvas.removeEventListener('wheel', onWheel);
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        className="universe-canvas"
        aria-label="Interactive Knowledge Universe Canvas"
      />
    );
  }
);
