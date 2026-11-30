import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useAura } from '../../AuraContext';

interface CrowdCanvasProps {
  src?: string;
  rows?: number;
  cols?: number;
}

/**
 * Generates an offscreen sprite sheet of 36 distinct hand-crafted AURA 4.0 citizens
 * (varied outfits in Clay, Butter, Oat, Mist, Blush, Sage & Ink, varied hair/turbans/accessories)
 * so CrowdCanvas works with zero external image dependencies.
 */
function buildProceduralCitizenSheet(cols = 9, rows = 4): HTMLCanvasElement {
  const cellW = 72;
  const cellH = 112;
  const sheet = document.createElement('canvas');
  sheet.width = cols * cellW;
  sheet.height = rows * cellH;
  const sctx = sheet.getContext('2d')!;

  const skins = ['#F2C9AC', '#E0A882', '#C6865C', '#9E6240', '#F5D5BE'];
  const outfits = ['#C9482C', '#F0C766', '#2E5A44', '#1F2D26', '#D9822B', '#586056', '#B85D43'];
  const pants = ['#1F2D26', '#3A433D', '#586056', '#2B2A22'];
  const hairs = ['#1F2D26', '#3B2B23', '#5A463A', '#141416'];

  for (let i = 0; i < cols * rows; i++) {
    const cx = (i % cols) * cellW + cellW / 2;
    const cy = Math.floor(i / cols) * cellH;

    const skin = skins[i % skins.length];
    const outfit = outfits[(i * 3) % outfits.length];
    const pant = pants[(i * 2) % pants.length];
    const hair = hairs[(i * 5) % hairs.length];
    const hasTurban = i % 7 === 0;
    const hasBag = i % 4 === 0;
    const hasMicOrPhone = i % 5 === 0;

    sctx.save();
    sctx.lineCap = 'round';
    sctx.lineJoin = 'round';

    // Ground shadow
    sctx.fillStyle = 'rgba(31, 45, 38, 0.10)';
    sctx.beginPath();
    sctx.ellipse(cx, cy + 102, 14, 4, 0, 0, Math.PI * 2);
    sctx.fill();

    // Legs (walking stride)
    sctx.strokeStyle = pant;
    sctx.lineWidth = 6.5;
    sctx.beginPath();
    sctx.moveTo(cx - 4, cy + 68);
    sctx.lineTo(cx - 10, cy + 98);
    sctx.moveTo(cx + 4, cy + 68);
    sctx.lineTo(cx + 11, cy + 98);
    sctx.stroke();

    // Shoes
    sctx.fillStyle = '#1F2D26';
    sctx.beginPath();
    sctx.ellipse(cx - 10, cy + 99, 5, 3, 0, 0, Math.PI * 2);
    sctx.ellipse(cx + 12, cy + 99, 5, 3, 0, 0, Math.PI * 2);
    sctx.fill();

    // Torso / Kurta / Coat
    sctx.fillStyle = outfit;
    sctx.strokeStyle = '#1F2D26';
    sctx.lineWidth = 1.8;
    sctx.beginPath();
    sctx.roundRect(cx - 13, cy + 36, 26, 36, 9);
    sctx.fill();
    sctx.stroke();

    // Bag strap if applicable
    if (hasBag) {
      sctx.strokeStyle = '#EFE7DB';
      sctx.lineWidth = 2.2;
      sctx.beginPath();
      sctx.moveTo(cx - 9, cy + 38);
      sctx.lineTo(cx + 10, cy + 66);
      sctx.stroke();
    }

    // Arms
    sctx.strokeStyle = skin;
    sctx.lineWidth = 5;
    sctx.beginPath();
    sctx.moveTo(cx - 12, cy + 42);
    sctx.lineTo(cx - 18, cy + 60);
    sctx.moveTo(cx + 12, cy + 42);
    sctx.lineTo(cx + (hasMicOrPhone ? 20 : 17), cy + (hasMicOrPhone ? 36 : 60));
    sctx.stroke();

    // Head
    sctx.fillStyle = skin;
    sctx.strokeStyle = '#1F2D26';
    sctx.lineWidth = 1.8;
    sctx.beginPath();
    sctx.arc(cx, cy + 23, 11.5, 0, Math.PI * 2);
    sctx.fill();
    sctx.stroke();

    // Hair or Turban
    if (hasTurban) {
      sctx.fillStyle = i % 2 === 0 ? '#C9482C' : '#F0C766';
      sctx.beginPath();
      sctx.ellipse(cx, cy + 14, 13, 8, -0.1, 0, Math.PI * 2);
      sctx.fill();
      sctx.stroke();
    } else {
      sctx.fillStyle = hair;
      sctx.beginPath();
      sctx.arc(cx - 1, cy + 20, 11.5, Math.PI * 0.9, Math.PI * 2.05);
      sctx.fill();
    }

    // Friendly eye dot
    sctx.fillStyle = '#1F2D26';
    sctx.beginPath();
    sctx.arc(cx + 5, cy + 23, 1.5, 0, Math.PI * 2);
    sctx.fill();

    sctx.restore();
  }

  return sheet;
}

export function CrowdCanvas({ src, rows = 4, cols = 9 }: CrowdCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { reducedMotion } = useAura();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const randomRange = (min: number, max: number) => min + Math.random() * (max - min);
    const randomIndex = <T,>(array: T[]) => (randomRange(0, array.length) | 0);
    const removeFromArray = <T,>(array: T[], i: number) => array.splice(i, 1)[0];
    const removeItemFromArray = <T,>(array: T[], item: T) => {
      const idx = array.indexOf(item);
      if (idx !== -1) removeFromArray(array, idx);
    };
    const removeRandomFromArray = <T,>(array: T[]) => removeFromArray(array, randomIndex(array));

    type Peep = {
      source: HTMLImageElement | HTMLCanvasElement;
      rect: number[];
      width: number;
      height: number;
      x: number;
      y: number;
      anchorY: number;
      scaleX: number;
      walk: gsap.core.Timeline | null;
      render: (c: CanvasRenderingContext2D) => void;
    };

    const stage = { width: 0, height: 0 };
    const allPeeps: Peep[] = [];
    const availablePeeps: Peep[] = [];
    const crowd: Peep[] = [];

    const resetPeep = (peep: Peep) => {
      const laneOffset = Math.round(Math.random() * 24);
      const startY = stage.height - peep.height - laneOffset;
      const startX = -peep.width;
      const endX = stage.width + peep.width;

      peep.scaleX = 1;
      peep.x = startX;
      peep.y = startY;
      peep.anchorY = startY;

      return { startY, endX };
    };

    const normalWalk = (peep: Peep) => {
      const { startY, endX } = resetPeep(peep);
      const xDuration = 38;
      const yDuration = 0.65;

      const tl = gsap.timeline();
      tl.timeScale(randomRange(0.8, 1.05));
      tl.to(peep, { duration: xDuration, x: endX, ease: 'none' }, 0);
      tl.to(
        peep,
        { duration: yDuration, repeat: Math.floor(xDuration / yDuration), yoyo: true, y: startY - 3 },
        0
      );
      return tl;
    };

    const EXCLUDED_KNIFE_INDICES = new Set<number>();
    const MAX_CROWD = 8;

    const createPeeps = (source: HTMLImageElement | HTMLCanvasElement, rCols: number, rRows: number) => {
      const w = source instanceof HTMLImageElement ? source.naturalWidth : source.width;
      const h = source instanceof HTMLImageElement ? source.naturalHeight : source.height;
      const rectW = w / rCols;
      const rectH = h / rRows;
      const total = rCols * rRows;

      for (let i = 0; i < total; i++) {
        if (EXCLUDED_KNIFE_INDICES.has(i)) continue;
        const rect = [(i % rCols) * rectW, ((i / rCols) | 0) * rectH, rectW, rectH];
        allPeeps.push({
          source,
          rect,
          width: rectW,
          height: rectH,
          x: 0,
          y: 0,
          anchorY: 0,
          scaleX: 1,
          walk: null,
          render(c) {
            c.save();
            c.translate(this.x, this.y);
            c.scale(this.scaleX, 1);
            c.drawImage(
              this.source,
              this.rect[0],
              this.rect[1],
              this.rect[2],
              this.rect[3],
              this.scaleX === -1 ? -this.width : 0,
              0,
              this.width,
              this.height
            );
            c.restore();
          },
        });
      }
    };

    const addPeepToCrowd = () => {
      const peep = removeRandomFromArray(availablePeeps);
      if (!peep) return;
      const walk = normalWalk(peep);
      walk.eventCallback('onComplete', () => {
        removeItemFromArray(crowd, peep);
        availablePeeps.push(peep);
        addPeepToCrowd();
      });
      peep.walk = walk;
      crowd.push(peep);
      crowd.sort((a, b) => a.anchorY - b.anchorY);
    };

    const initCrowd = () => {
      let spawned = 0;
      while (availablePeeps.length && spawned < MAX_CROWD) {
        addPeepToCrowd();
        spawned++;
        const last = crowd[crowd.length - 1];
        if (last?.walk) {
          last.walk.progress(Math.random());
          if (reducedMotion) last.walk.pause();
        }
      }
    };

    const render = () => {
      if (!canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.save();
      const dpr = window.devicePixelRatio || 1;
      ctx.scale(dpr, dpr);
      crowd.forEach((p) => p.render(ctx));
      ctx.restore();
    };

    const resize = () => {
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      stage.width = canvas.clientWidth;
      stage.height = canvas.clientHeight;
      canvas.width = stage.width * dpr;
      canvas.height = stage.height * dpr;

      crowd.forEach((p) => p.walk?.kill());
      crowd.length = 0;
      availablePeeps.length = 0;
      availablePeeps.push(...allPeeps);
      initCrowd();
      render();
    };

    const startWithSource = (source: HTMLImageElement | HTMLCanvasElement, rCols: number, rRows: number) => {
      createPeeps(source, rCols, rRows);
      resize();
      if (!reducedMotion) {
        gsap.ticker.add(render);
      }
    };

    if (src) {
      const img = document.createElement('img');
      img.onload = () => startWithSource(img, rows, cols);
      img.onerror = () => startWithSource(buildProceduralCitizenSheet(9, 4), 9, 4);
      img.src = src;
    } else {
      startWithSource(buildProceduralCitizenSheet(9, 4), 9, 4);
    }

    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      gsap.ticker.remove(render);
      crowd.forEach((p) => p.walk?.kill());
    };
  }, [src, rows, cols, reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Animated crowd of citizens walking across the civic stage"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
}
