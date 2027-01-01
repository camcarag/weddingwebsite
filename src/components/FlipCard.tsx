"use client";

// Adapted from the React Bits FlipCard for a responsive, horizontal photo card.
import { useId, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "motion/react";
import "./FlipCard.css";

const tiltSpring = { stiffness: 240, damping: 24, mass: 0.6 };
const liftSpring = { stiffness: 320, damping: 26 };
const snap = (degrees: number) => Math.round(degrees / 180) * 180;
const isBack = (degrees: number) => Math.abs(degrees / 180) % 2 === 1;
const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Grip = {
  id: number;
  start: number;
  base: number;
  samples: { time: number; angle: number }[];
};

type FlipCardProps = {
  front: ReactNode;
  frontOverlay?: ReactNode;
  back: ReactNode;
  ariaLabel: string;
};

export default function FlipCard({ front, frontOverlay, back, ariaLabel }: FlipCardProps) {
  const backId = useId();
  const [flipped, setFlipped] = useState(false);
  const grip = useRef<Grip | null>(null);
  const dragged = useRef(false);
  const target = useRef(0);
  const turn = useMotionValue(0);
  const tiltX = useSpring(0, tiltSpring);
  const tiltY = useSpring(0, tiltSpring);
  const lift = useSpring(1, liftSpring);
  const sheen = useSpring(0, liftSpring);
  const gx = useSpring(50, tiltSpring);
  const gy = useSpring(50, tiltSpring);
  const rotation = useTransform(() => turn.get() + tiltY.get());
  const transform = useMotionTemplate`perspective(1100px) scale(${lift}) rotateX(${tiltX}deg) rotateY(${rotation}deg)`;
  const glare = useMotionTemplate`radial-gradient(circle at ${gx}% ${gy}%, #fff 0%, transparent 65%)`;
  const facing = useTransform(turn, value => Math.cos(value * Math.PI / 180));
  const shadow = useTransform(facing, Math.abs);
  const overlayOpacity = useTransform(facing, value => Math.max(0, value) ** 2);

  function settle(angle: number, velocity = 0) {
    target.current = angle;
    setFlipped(isBack(angle));
    if (reduceMotion()) turn.jump(angle);
    else animate(turn, angle, { type: "spring", stiffness: 170, damping: 20, velocity, restDelta: 0.05 });
  }

  function rest() {
    tiltX.set(0);
    tiltY.set(0);
    lift.set(1);
    sheen.set(0);
  }

  function onPointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || !event.isPrimary || grip.current) return;
    dragged.current = false;
    if (reduceMotion()) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    turn.stop();
    grip.current = { id: event.pointerId, start: event.clientX, base: turn.get(), samples: [] };
    lift.set(0.985);
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || reduceMotion()) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const hold = grip.current;
    if (hold) {
      if (hold.id !== event.pointerId) return;
      const dx = event.clientX - hold.start;
      if (!dragged.current) {
        if (Math.abs(dx) < (event.pointerType === "touch" ? 8 : 4)) return;
        dragged.current = true;
        rest();
        lift.set(1.02);
      }
      const angle = hold.base + dx / bounds.width * 180;
      turn.set(angle);
      const time = performance.now();
      hold.samples.push({ time, angle });
      while (hold.samples.length > 2 && time - hold.samples[0].time > 90) hold.samples.shift();
      return;
    }
    if (event.pointerType === "touch") return;
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    tiltX.set((0.5 - y) * 12);
    tiltY.set((x - 0.5) * 12);
    lift.set(1.02);
    gx.set(x * 100);
    gy.set(y * 100);
    sheen.set(0.15);
  }

  function release(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const hold = grip.current;
    if (!hold || hold.id !== event.pointerId) return;
    grip.current = null;
    rest();
    if (cancelled) return settle(target.current);
    if (!dragged.current) return; // The native button click handles taps and keyboard input.

    const first = hold.samples[0];
    const last = hold.samples[hold.samples.length - 1];
    const velocity = last.time > first.time && performance.now() - last.time < 60
      ? (last.angle - first.angle) * 1000 / (last.time - first.time)
      : 0;
    const nearest = snap(turn.get());
    const projected = snap(turn.get() + velocity * 0.16);
    settle(Math.max(nearest - 180, Math.min(nearest + 180, projected)), velocity);
  }

  return (
    <button
      type="button"
      className="flip-card"
      aria-label={ariaLabel}
      aria-pressed={flipped}
      aria-describedby={flipped ? backId : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={event => release(event)}
      onPointerCancel={event => release(event, true)}
      onLostPointerCapture={event => release(event, true)}
      onPointerLeave={() => { if (!grip.current) rest(); }}
      onClick={event => {
        if (event.detail && dragged.current) return;
        const base = target.current;
        settle(isBack(base) ? base - 180 : base + 180);
      }}
      onDragStart={event => event.preventDefault()}
    >
      <motion.span className="flip-card__shadow" style={{ scaleX: shadow, opacity: shadow }} />
      <motion.span className="flip-card__rotor" style={{ transform }}>
        <span className="flip-card__face" aria-hidden={flipped}>
          {front}
          <motion.span className="flip-card__glare" style={{ background: glare, opacity: sheen }} />
        </span>
        <span id={backId} className="flip-card__face flip-card__back" aria-hidden={!flipped}>
          {back}
          <motion.span className="flip-card__glare" style={{ background: glare, opacity: sheen }} />
        </span>
      </motion.span>
      {frontOverlay && (
        <motion.span className="flip-card__overlay" aria-hidden="true" style={{ opacity: overlayOpacity }}>
          {frontOverlay}
        </motion.span>
      )}
    </button>
  );
}
