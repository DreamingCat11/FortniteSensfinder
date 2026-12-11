import { useEffect, useRef, useState } from 'react';
import {
  clamp,
  clamp01,
  formatSens,
  sensGain,
  verdictFor,
  type Device,
  type ExerciseConfig,
  type ExerciseResult,
  type SensValues,
} from '../lib/sens';
import { GamepadIcon } from './icons';

type Props = {
  exercise: ExerciseConfig;
  round: number;
  sens: SensValues;
  device: Device;
  onComplete: (result: ExerciseResult) => void;
  onExit: () => void;
};

type HudItem = { label: string; value: string };
type Ring = { x: number; y: number; age: number; life: number; hit: boolean };
type Axis = 'h' | 'v';

type Lockable = HTMLElement & {
  requestPointerLock(options?: { unadjustedMovement?: boolean }): Promise<void> | void;
};

const COUNTDOWN_STEP_MS = 800;
const SHOT_COOLDOWN_MS = 90;
const FLICK_TIME_LIMIT = 60;
/** Pad look speed in pixels per second at gain 1. */
const PAD_SPEED = 780;

export function Arena({ exercise, round, sens, device, onComplete, onExit }: Props) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const completeRef = useRef(onComplete);
  const gainRef = useRef(sensGain(device, exercise.key, sens[exercise.key]));

  const [count, setCount] = useState(3);
  const [hud, setHud] = useState<HudItem[]>([]);
  const [progress, setProgress] = useState(0);
  const [padOn, setPadOn] = useState(false);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    const stageNode = wrapRef.current;
    const canvasNode = canvasRef.current;
    if (!stageNode || !canvasNode) return;
    const contextNode = canvasNode.getContext('2d');
    if (!contextNode) return;

    const wrap: HTMLDivElement = stageNode;
    const canvas: HTMLCanvasElement = canvasNode;
    const ctx: CanvasRenderingContext2D = contextNode;

    const gain = gainRef.current;
    const isFlicks = exercise.kind === 'flick';
    const totalTargets = exercise.targets ?? 12;
    const duration = exercise.duration ?? FLICK_TIME_LIMIT;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    let w = Math.max(1, wrap.clientWidth);
    let h = Math.max(1, wrap.clientHeight);

    const aim = { x: w / 2, y: h / 2 };
    const pointer = { x: w / 2, y: h / 2, ready: false };

    const state = {
      running: false,
      finished: false,
      elapsed: 0,
      lastShot: 0,
      targetVisible: false,
      targetX: w / 2,
      targetY: h / 2,
      targetR: 24,
      targetSpawn: 0,
      targetAxis: 'h' as Axis,
      spawnCount: 0,
      nextSpawnAt: 0,
      hits: 0,
      shots: 0,
      hitTimes: [] as number[],
      axisShots: { h: 0, v: 0 } as Record<Axis, number>,
      axisHits: { h: 0, v: 0 } as Record<Axis, number>,
      axisTimes: { h: [] as number[], v: [] as number[] } as Record<Axis, number[]>,
      trackTime: 0,
      onTargetTime: 0,
      trackErrorSum: 0,
      aheadTime: 0,
      behindTime: 0,
      prevVX: 0,
      prevVY: 0,
      prevAimX: w / 2,
      prevAimY: h / 2,
      reversalUntil: 0,
      flickStartX: w / 2,
      flickStartY: h / 2,
      flickTravel: 0,
      efficiencySum: 0,
      efficiencySamples: 0,
      overshootShots: 0,
      shortShots: 0,
      longShots: 0,
      effects: [] as Ring[],
    };

    function radiusFor(): number {
      return Math.max(7, Math.min(w, h) * exercise.radius);
    }

    function fit() {
      w = Math.max(1, wrap.clientWidth);
      h = Math.max(1, wrap.clientHeight);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      state.targetR = radiusFor();
      aim.x = clamp(aim.x, 0, w);
      aim.y = clamp(aim.y, 0, h);
      pointer.x = clamp(pointer.x, 0, w);
      pointer.y = clamp(pointer.y, 0, h);
    }

    state.targetR = radiusFor();
    fit();

    const resizeObserver = new ResizeObserver(() => fit());
    resizeObserver.observe(wrap);

    function targetAt(t: number): { x: number; y: number } {
      const cx = w / 2;
      const cy = h / 2;
      switch (exercise.pattern) {
        case 'bounce': {
          const period = 2.5;
          const phase = (t / period) % 1;
          const tri = 1 - Math.abs(phase * 2 - 1);
          return {
            x: cx + (tri * 2 - 1) * w * 0.31,
            y: cy + Math.sin(t * 1.15) * h * 0.09,
          };
        }
        case 'drift':
          return {
            x: cx + Math.sin(t * 0.33 + 0.8) * w * 0.3,
            y: cy + Math.sin(t * 0.47 + 2.1) * h * 0.22,
          };
        case 'focus':
          return {
            x: cx + Math.sin(t * 0.5 + 0.5) * w * 0.22 + Math.sin(t * 1.4) * w * 0.03,
            y:
              cy +
              Math.sin(t * 0.78 + 1.7) * h * 0.18 +
              Math.cos(t * 1.2) * h * 0.03,
          };
        case 'micro':
          return {
            x: cx + Math.sin(t * 0.52) * w * 0.06 + Math.sin(t * 2.8) * w * 0.011,
            y:
              cy +
              Math.sin(t * 0.77 + 1.3) * h * 0.05 +
              Math.cos(t * 2.2) * h * 0.012,
          };
        default:
          return {
            x: cx + Math.sin(t * 0.72) * w * 0.33 + Math.sin(t * 1.9 + 1.1) * w * 0.05,
            y:
              cy +
              Math.sin(t * 1.15 + 0.6) * h * 0.26 +
              Math.cos(t * 2.3) * h * 0.04,
          };
      }
    }

    function hitRate(hits: number, shots: number): number {
      return shots > 0 ? hits / shots : 0;
    }

    function speedScore(times: number[]): number {
      if (times.length === 0) return 0;
      const avg = times.reduce((sum, time) => sum + time, 0) / times.length;
      return clamp01((1500 - avg) / 900);
    }

    function trackStats() {
      const ratio = state.trackTime > 0 ? state.onTargetTime / state.trackTime : 0;
      const meanError =
        state.trackTime > 0 ? state.trackErrorSum / state.trackTime : 2.5;
      const accuracy = clamp01(1 - meanError / 1.4);
      return { ratio, meanError, accuracy };
    }

    function feelForRun(): number | undefined {
      if (isFlicks) {
        const signal = state.shortShots + state.longShots;
        if (signal === 0) return undefined;
        return clamp(
          ((state.longShots - state.shortShots) / Math.max(4, state.shots)) * 2,
          -1,
          1,
        );
      }
      const total = state.aheadTime + state.behindTime;
      if (total < state.trackTime * 0.03) return undefined;
      return clamp(((state.aheadTime - state.behindTime) / total) * 1.2, -1, 1);
    }

    function buildResult(): ExerciseResult {
      const feel = feelForRun();

      if (isFlicks) {
        const accuracy = hitRate(state.hits, state.shots);
        const speed = speedScore(state.hitTimes);
        const efficiency =
          state.efficiencySamples > 0
            ? state.efficiencySum / state.efficiencySamples
            : 0.6;
        const overshootRate =
          state.shots > 0 ? state.overshootShots / state.shots : 0;
        const control = clamp01(0.62 * efficiency + 0.38 * (1 - overshootRate));
        const score = clamp01(accuracy * 0.55 + speed * 0.25 + control * 0.2);

        const axisScore = (axis: Axis) => {
          const axisShots = state.axisShots[axis];
          if (axisShots === 0) return score;
          return clamp01(
            hitRate(state.axisHits[axis], axisShots) * 0.55 +
              speedScore(state.axisTimes[axis]) * 0.25 +
              control * 0.2,
          );
        };

        const avgMs =
          state.hitTimes.length > 0
            ? Math.round(
                state.hitTimes.reduce((sum, time) => sum + time, 0) /
                  state.hitTimes.length,
              )
            : 0;
        const bestMs =
          state.hitTimes.length > 0 ? Math.round(Math.min(...state.hitTimes)) : 0;

        return {
          id: exercise.id,
          score,
          statLabel: 'Ø Reaktion',
          statValue: avgMs > 0 ? `${avgMs} ms` : '–',
          verdict: verdictFor(score),
          feel,
          flicks: {
            hits: state.hits,
            shots: state.shots,
            total: totalTargets,
            avgMs,
            vScore: axisScore('v'),
            hScore: axisScore('h'),
            accuracy,
            overshootRate,
            bestMs,
          },
        };
      }

      const { ratio, meanError, accuracy } = trackStats();
      const score = clamp01((ratio * 0.62 + accuracy * 0.38) * exercise.factor);

      return {
        id: exercise.id,
        score,
        statLabel: 'Im Ziel',
        statValue: `${Math.round(ratio * 100)} %`,
        verdict: verdictFor(score),
        feel,
        track: { accuracy, meanError, ratio },
      };
    }

    let finishTimer = 0;

    function finish() {
      if (state.finished) return;
      state.finished = true;
      state.running = false;
      const result = buildResult();
      finishTimer = window.setTimeout(() => completeRef.current(result), 420);
    }

    function spawnFlick(now: number) {
      const r = radiusFor();
      const margin = Math.max(36, r * 1.8);
      let x = w / 2;
      let y = h / 2;

      if (exercise.id === 'verticals') {
        const top = state.spawnCount % 2 === 0;
        x = clamp(
          w / 2 + (Math.random() - 0.5) * w * 0.24,
          margin + r,
          w - margin - r,
        );
        y = top
          ? margin + r + Math.random() * h * 0.16
          : h - margin - r - Math.random() * h * 0.16;
      } else if (exercise.id === 'switch') {
        const left = state.spawnCount % 2 === 0;
        x = left
          ? w * 0.2 + Math.random() * w * 0.08
          : w * 0.72 + Math.random() * w * 0.08;
        y = h / 2 + (Math.random() - 0.5) * h * 0.26;
        x = clamp(x, margin + r, w - margin - r);
        y = clamp(y, margin + r, h - margin - r);
      } else {
        const vertical = state.spawnCount % 2 === 0;
        for (let attempt = 0; attempt < 30; attempt += 1) {
          const sign = Math.random() < 0.5 ? -1 : 1;
          const spread = 0.5 + Math.random() * 0.5;
          if (vertical) {
            x = w / 2 + (Math.random() - 0.5) * w * 0.22;
            y = h / 2 + sign * Math.max(70, h / 2 - margin - r) * spread;
          } else {
            y = h / 2 + (Math.random() - 0.5) * h * 0.22;
            x = w / 2 + sign * Math.max(90, w / 2 - margin - r) * spread;
          }
          x = clamp(x, margin + r, w - margin - r);
          y = clamp(y, margin + r, h - margin - r);
          if (Math.hypot(x - aim.x, y - aim.y) > Math.min(w, h) * 0.18) break;
        }
      }

      state.targetX = x;
      state.targetY = y;
      state.targetR = r;
      state.targetSpawn = now;
      state.targetVisible = true;
      state.targetAxis =
        exercise.id === 'verticals'
          ? 'v'
          : exercise.id === 'switch'
            ? 'h'
            : Math.abs(y - h / 2) >= Math.abs(x - w / 2)
              ? 'v'
              : 'h';
      state.spawnCount += 1;
      state.flickStartX = aim.x;
      state.flickStartY = aim.y;
      state.flickTravel = 0;
    }

    function shoot() {
      if (!isFlicks || !state.running) return;
      const now = performance.now();
      if (now - state.lastShot < SHOT_COOLDOWN_MS) return;
      // A click without a target is no miss. It must not lower the accuracy.
      if (!state.targetVisible) return;
      state.lastShot = now;
      state.shots += 1;

      const axis = state.targetAxis;
      const targetX = state.targetX;
      const targetY = state.targetY;
      const targetR = state.targetR;
      const startX = state.flickStartX;
      const startY = state.flickStartY;
      const startDist = Math.hypot(targetX - startX, targetY - startY);
      state.axisShots[axis] += 1;

      const hit = Math.hypot(aim.x - targetX, aim.y - targetY) <= targetR * 1.3;
      state.effects.push({
        x: aim.x,
        y: aim.y,
        age: 0,
        life: hit ? 0.55 : 0.4,
        hit,
      });

      if (!hit) {
        if (startDist > 40) {
          const dirX = (targetX - startX) / startDist;
          const dirY = (targetY - startY) / startDist;
          const proj = (aim.x - startX) * dirX + (aim.y - startY) * dirY;
          const perp = Math.abs((aim.x - startX) * dirY - (aim.y - startY) * dirX);
          if (perp < targetR * 2.5) {
            if (proj > startDist + targetR) {
              // Clicked past the target: the field turned too far.
              state.overshootShots += 1;
              state.longShots += 1;
            } else if (proj < startDist - targetR) {
              // Clicked short of the target: the field did not turn enough.
              state.shortShots += 1;
            }
          }
        }
        return;
      }

      state.hits += 1;
      const reaction = now - state.targetSpawn;
      state.hitTimes.push(reaction);
      state.axisHits[axis] += 1;
      state.axisTimes[axis].push(reaction);

      const efficiency =
        startDist <= targetR
          ? 1
          : clamp01(startDist / Math.max(startDist, state.flickTravel));
      state.efficiencySum += efficiency;
      state.efficiencySamples += 1;

      state.targetVisible = false;
      state.nextSpawnAt = now + 200;

      if (state.hits >= totalTargets) finish();
    }

    function update(dt: number) {
      if (!state.running) return;
      const t = state.elapsed;

      if (isFlicks) {
        if (!state.targetVisible && performance.now() >= state.nextSpawnAt) {
          spawnFlick(performance.now());
        }
      } else {
        const next = targetAt(t);
        const vx = (next.x - state.targetX) / Math.max(dt, 0.001);
        const vy = (next.y - state.targetY) / Math.max(dt, 0.001);
        const aimVX = (aim.x - state.prevAimX) / Math.max(dt, 0.001);
        const aimVY = (aim.y - state.prevAimY) / Math.max(dt, 0.001);
        const speed = Math.hypot(vx, vy);
        const prevSpeed = Math.hypot(state.prevVX, state.prevVY);

        // Ignore the short moment in which the target turns around.
        if (prevSpeed > 25 && vx * state.prevVX + vy * state.prevVY < 0) {
          state.reversalUntil = t + 0.16;
        }

        const r = state.targetR;
        const dx = aim.x - next.x;
        const dy = aim.y - next.y;

        // At the field edge the crosshair cannot follow. That is no sens signal.
        const atEdge =
          aim.x <= 8.5 || aim.x >= w - 8.5 || aim.y <= 8.5 || aim.y >= h - 8.5;

        if (speed > 25 && t > state.reversalUntil && !atEdge) {
          const ux = vx / speed;
          const uy = vy / speed;
          const along = dx * ux + dy * uy;
          const closing = (aimVX - vx) * ux + (aimVY - vy) * uy;
          if (along > r * 0.5 && closing > 30) {
            // Crosshair runs away in front of the target.
            state.aheadTime += dt;
          } else if (along < -r * 0.5 && closing < -30) {
            // Crosshair falls behind the target.
            state.behindTime += dt;
          }
        }

        state.prevVX = vx;
        state.prevVY = vy;
        state.prevAimX = aim.x;
        state.prevAimY = aim.y;

        state.targetX = next.x;
        state.targetY = next.y;
        state.targetVisible = true;

        const distance = Math.hypot(dx, dy);
        state.trackTime += dt;
        if (distance <= r) state.onTargetTime += dt;
        state.trackErrorSum += clamp(distance / Math.max(1, r), 0, 2.5) * dt;
      }

      for (const effect of state.effects) effect.age += dt;
      state.effects = state.effects.filter((effect) => effect.age < effect.life);

      if (state.elapsed >= duration) finish();
    }

    function drawTarget(time: number) {
      const { targetX: x, targetY: y, targetR: r } = state;
      const pulse = 1 + Math.sin(time / 380) * 0.035;

      const glow = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6);
      glow.addColorStop(0, 'rgba(84, 168, 255, 0.3)');
      glow.addColorStop(1, 'rgba(84, 168, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r * 2.6, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(47, 123, 255, 0.16)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#63b4ff';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(140, 205, 255, 0.5)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, Math.max(2.2, r * 0.15), 0, Math.PI * 2);
      ctx.fillStyle = '#f2f8ff';
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < 4; i += 1) {
        const angle = (Math.PI / 2) * i;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        ctx.moveTo(x + cos * (r + 4), y + sin * (r + 4));
        ctx.lineTo(x + cos * (r + 10), y + sin * (r + 10));
      }
      ctx.strokeStyle = 'rgba(130, 200, 255, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    function draw(time: number) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const background = ctx.createLinearGradient(0, 0, w, h);
      background.addColorStop(0, '#08132b');
      background.addColorStop(1, '#040a18');
      ctx.fillStyle = background;
      ctx.fillRect(0, 0, w, h);

      const glow = ctx.createRadialGradient(
        w * 0.5,
        h * 0.48,
        0,
        w * 0.5,
        h * 0.48,
        Math.max(w, h) * 0.62,
      );
      glow.addColorStop(0, 'rgba(47, 123, 255, 0.18)');
      glow.addColorStop(0.55, 'rgba(47, 123, 255, 0.05)');
      glow.addColorStop(1, 'rgba(4, 10, 24, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const step = Math.max(34, Math.round(Math.min(w, h) / 11));
      ctx.beginPath();
      for (let gx = step; gx < w; gx += step) {
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, h);
      }
      for (let gy = step; gy < h; gy += step) {
        ctx.moveTo(0, gy);
        ctx.lineTo(w, gy);
      }
      ctx.strokeStyle = 'rgba(96, 152, 255, 0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.34, 0, Math.PI * 2);
      ctx.setLineDash([3, 12]);
      ctx.strokeStyle = 'rgba(110, 170, 255, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);

      const corner = 22;
      const pad = 14;
      ctx.beginPath();
      ctx.moveTo(pad, pad + corner);
      ctx.lineTo(pad, pad);
      ctx.lineTo(pad + corner, pad);
      ctx.moveTo(w - pad - corner, pad);
      ctx.lineTo(w - pad, pad);
      ctx.lineTo(w - pad, pad + corner);
      ctx.moveTo(pad, h - pad - corner);
      ctx.lineTo(pad, h - pad);
      ctx.lineTo(pad + corner, h - pad);
      ctx.moveTo(w - pad - corner, h - pad);
      ctx.lineTo(w - pad, h - pad);
      ctx.lineTo(w - pad, h - pad - corner);
      ctx.strokeStyle = 'rgba(110, 170, 255, 0.32)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (exercise.id === 'scope') {
        const vignette = ctx.createRadialGradient(
          w / 2,
          h / 2,
          Math.min(w, h) * 0.24,
          w / 2,
          h / 2,
          Math.max(w, h) * 0.62,
        );
        vignette.addColorStop(0, 'rgba(2, 6, 16, 0)');
        vignette.addColorStop(0.65, 'rgba(2, 6, 16, 0.3)');
        vignette.addColorStop(1, 'rgba(2, 6, 16, 0.88)');
        ctx.fillStyle = vignette;
        ctx.fillRect(0, 0, w, h);

        ctx.strokeStyle = 'rgba(150, 205, 255, 0.28)';
        ctx.lineWidth = 1.5;
        for (let i = -2; i <= 2; i += 1) {
          if (i === 0) continue;
          const length = i % 2 === 0 ? 10 : 6;
          const y = h / 2 + i * 22;
          ctx.beginPath();
          ctx.moveTo(w - 34, y);
          ctx.lineTo(w - 34 + length, y);
          ctx.moveTo(34, y);
          ctx.lineTo(34 - length, y);
          ctx.stroke();
        }
      }

      if (state.targetVisible) drawTarget(time);

      for (const effect of state.effects) {
        const k = clamp01(effect.age / effect.life);
        ctx.globalAlpha = 1 - k;
        ctx.strokeStyle = effect.hit ? '#7ff0ff' : '#ff5d73';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, 6 + k * 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      ctx.save();
      ctx.translate(aim.x, aim.y);
      ctx.lineCap = 'round';
      const gap = 4;
      const length = 9;
      ctx.beginPath();
      ctx.moveTo(-gap - length, 0);
      ctx.lineTo(-gap, 0);
      ctx.moveTo(gap, 0);
      ctx.lineTo(gap + length, 0);
      ctx.moveTo(0, -gap - length);
      ctx.lineTo(0, -gap);
      ctx.moveTo(0, gap);
      ctx.lineTo(0, gap + length);
      ctx.strokeStyle = 'rgba(3, 8, 18, 0.85)';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = '#f3f8ff';
      ctx.lineWidth = 1.6;
      ctx.shadowColor = 'rgba(110, 190, 255, 0.8)';
      ctx.shadowBlur = 8;
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#ffd54a';
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function localPoint(event: PointerEvent) {
      const rect = wrap.getBoundingClientRect();
      return {
        x: clamp(event.clientX - rect.left, 0, w),
        y: clamp(event.clientY - rect.top, 0, h),
      };
    }

    function moveAim(dx: number, dy: number) {
      const scaledX = dx * gain;
      const scaledY = dy * gain;
      aim.x = clamp(aim.x + scaledX, 8, w - 8);
      aim.y = clamp(aim.y + scaledY, 8, h - 8);
      if (isFlicks && state.running && state.targetVisible) {
        state.flickTravel += Math.hypot(scaledX, scaledY);
      }
    }

    function onMove(event: PointerEvent) {
      if (document.pointerLockElement === wrap) {
        moveAim(event.movementX || 0, event.movementY || 0);
        return;
      }
      // Without pointer lock the cursor stops at the window edge, so the
      // field keeps the last pointer position and only uses the movement.
      const point = localPoint(event);
      if (!pointer.ready) {
        pointer.x = point.x;
        pointer.y = point.y;
        pointer.ready = true;
        return;
      }
      moveAim(point.x - pointer.x, point.y - pointer.y);
      pointer.x = point.x;
      pointer.y = point.y;
    }

    function onDown(event: PointerEvent) {
      event.preventDefault();
      const point = localPoint(event);
      pointer.x = point.x;
      pointer.y = point.y;
      pointer.ready = true;
      if (document.pointerLockElement !== wrap) lockPointer();
      shoot();
    }

    function lockPointer() {
      if (document.pointerLockElement === wrap) return;
      const el = wrap as Lockable;
      try {
        const result = el.requestPointerLock({ unadjustedMovement: true });
        if (result && typeof result.catch === 'function') {
          result.catch(() => {
            try {
              const plain = el.requestPointerLock();
              if (plain && typeof plain.catch === 'function') plain.catch(() => {});
            } catch {
              // Pointer lock stays off; the cursor fallback keeps working.
            }
          });
        }
      } catch {
        try {
          el.requestPointerLock();
        } catch {
          // Pointer lock stays off; the cursor fallback keeps working.
        }
      }
    }

    function onLockChange() {
      const active = document.pointerLockElement === wrap;
      setLocked(active);
      if (active) {
        pointer.ready = false;
      }
    }

    function onLockError() {
      setLocked(false);
    }

    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerdown', onDown);
    document.addEventListener('pointerlockchange', onLockChange);
    document.addEventListener('pointerlockerror', onLockError);

    const lockTimer = window.setTimeout(() => lockPointer(), 120);

    let padWasOn = false;
    let padPrevShoot = false;

    function pollGamepad(dt: number) {
      const getGamepads = navigator.getGamepads?.bind(navigator);
      if (!getGamepads) return;
      const pads = getGamepads();
      let pad: Gamepad | null = null;
      for (const candidate of pads) {
        if (candidate && candidate.connected) {
          pad = candidate;
          break;
        }
      }

      if (!pad) {
        if (padWasOn) {
          padWasOn = false;
          setPadOn(false);
        }
        padPrevShoot = false;
        return;
      }

      if (!padWasOn) {
        padWasOn = true;
        setPadOn(true);
      }

      const stickX = pad.axes[2] ?? 0;
      const stickY = pad.axes[3] ?? 0;
      if (Math.hypot(stickX, stickY) > 0.16 && state.running) {
        moveAim(stickX * PAD_SPEED * dt, stickY * PAD_SPEED * dt);
      }

      const pressed = pad.buttons[0]?.pressed ?? false;
      if (pressed && !padPrevShoot) shoot();
      padPrevShoot = pressed;
    }

    function snapshot(): { items: HudItem[]; progress: number } {
      if (isFlicks) {
        const average =
          state.hitTimes.length > 0
            ? Math.round(
                state.hitTimes.reduce((sum, time) => sum + time, 0) /
                  state.hitTimes.length,
              )
            : 0;
        return {
          items: [
            { label: 'Treffer', value: `${state.hits} / ${totalTargets}` },
            { label: 'Ø Reaktion', value: average > 0 ? `${average} ms` : '–' },
            {
              label: 'Trefferquote',
              value: `${Math.round(hitRate(state.hits, state.shots) * 100)} %`,
            },
          ],
          progress: state.hits / totalTargets,
        };
      }
      const { ratio, accuracy } = trackStats();
      return {
        items: [
          { label: 'Im Ziel', value: `${Math.round(ratio * 100)} %` },
          { label: 'Präzision', value: `${Math.round(accuracy * 100)} %` },
          {
            label: 'Restzeit',
            value: `${Math.max(0, Math.ceil(duration - state.elapsed))} s`,
          },
        ],
        progress: state.elapsed / duration,
      };
    }

    let raf = 0;
    let lastTs = 0;
    let lastHud = -1000;

    function loop(ts: number) {
      raf = requestAnimationFrame(loop);
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(0.06, Math.max(0, (ts - lastTs) / 1000));
      lastTs = ts;

      if (state.running) {
        state.elapsed += dt;
        update(dt);
      }

      pollGamepad(dt);
      draw(ts);

      if (ts - lastHud > 90) {
        lastHud = ts;
        const info = snapshot();
        setHud(info.items);
        setProgress(clamp01(info.progress));
      }
    }

    setCount(3);
    setHud([]);
    setProgress(0);
    let current = 3;
    const countdownTimer = window.setInterval(() => {
      current -= 1;
      if (current <= 0) {
        window.clearInterval(countdownTimer);
        state.elapsed = 0;
        state.prevAimX = aim.x;
        state.prevAimY = aim.y;
        if (isFlicks) {
          state.targetVisible = false;
          state.nextSpawnAt = performance.now() + 220;
        } else {
          const start = targetAt(0);
          state.targetX = start.x;
          state.targetY = start.y;
          state.targetVisible = true;
        }
        state.running = true;
        setCount(0);
      } else {
        setCount(current);
      }
    }, COUNTDOWN_STEP_MS);

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(countdownTimer);
      window.clearTimeout(finishTimer);
      window.clearTimeout(lockTimer);
      resizeObserver.disconnect();
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointerlockchange', onLockChange);
      document.removeEventListener('pointerlockerror', onLockError);
      if (document.pointerLockElement === wrap) document.exitPointerLock();
    };
  }, [exercise]);

  const lockHint = locked
    ? 'Maus gefangen · Esc löst'
    : 'Klick ins Feld fängt die Maus';

  return (
    <div className="arena">
      <div className="arena-top">
        <span className="arena-tag">
          <i aria-hidden="true" />
          {round > 1 ? `Runde ${round} · ` : ''}
          {exercise.eyebrow}
        </span>
        <div className="arena-top-right">
          <span className="arena-sens" title="Mit diesem Wert dreht das Übungsfeld">
            {exercise.sensKey} {formatSens(exercise.key, sens[exercise.key])}
          </span>
          <div className="arena-metrics">
            {hud.map((item) => (
              <div className="arena-metric" key={item.label}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
          <button type="button" className="arena-exit" onClick={onExit}>
            Abbrechen
          </button>
        </div>
      </div>

      <div className="arena-stage" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className="arena-canvas"
          aria-label={`Übungsfeld für ${exercise.title}`}
        />
        {count > 0 ? (
          <div className="arena-overlay">
            <div className="countdown" key={count}>
              {count}
            </div>
            <p>Gleich geht’s los</p>
          </div>
        ) : null}
        {padOn ? (
          <div className="pad-badge">
            <GamepadIcon /> Controller aktiv
          </div>
        ) : null}
        {exercise.kind === 'flick' && count === 0 ? (
          <div className="arena-corner-hint">Ziele anklicken</div>
        ) : null}
      </div>

      <div className="arena-track" aria-hidden="true">
        <span style={{ width: `${progress * 100}%` }} />
      </div>

      <p className="arena-hint">
        <span>
          {exercise.kind === 'flick'
            ? padOn
              ? 'Rechter Stick zielt · A schießt'
              : 'Maus bewegen · Klick schießt'
            : padOn
              ? 'Rechter Stick: Fadenkreuz ins Ziel halten'
              : 'Maus bewegen: Fadenkreuz ins Ziel halten'}
        </span>
        <span className="arena-hint-right">
          <span className="arena-lock">{lockHint}</span>
          <span>{exercise.goal}</span>
        </span>
      </p>
    </div>
  );
}
