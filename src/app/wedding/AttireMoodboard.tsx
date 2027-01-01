"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import looks from "./attireLooks.json";

type Props = {
  board: keyof typeof looks;
  src: string;
  alt: string;
};

function LookPhoto({ look }: { look: { file: string; label: string } }) {
  return (
    <Image
      key={look.file}
      unoptimized
      loading="eager"
      src={`/wedding/looks/${look.file}.webp`}
      alt={look.label}
      width={850}
      height={1280}
    />
  );
}

export default function AttireMoodboard({ board, src, alt }: Props) {
  const items = looks[board];
  const boardId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [preview, setPreview] = useState<{ index: number; below: boolean } | null>(null);
  const [selected, setSelected] = useState<number | null>(null);

  useEffect(() => {
    if (preview === null) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") setPreview(null);
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [preview]);

  function open(index: number, fromPointer = false) {
    setPreview(null);
    setSelected(index);
    dialog.current?.toggleAttribute("data-pointer-open", fromPointer);
    dialog.current?.showModal();
  }

  function step(delta: number) {
    setSelected(index => index === null ? null : (index + delta + items.length) % items.length);
  }

  return (
    <figure className="attire-moodboard">
      <div className="attire-collage">
        <Image unoptimized src={src} alt={alt} width={1200} height={1500} />
        {/* The paths follow the original photo layers, back to front, including the paper margin. */}
        <svg viewBox="0 0 1000 1250" role="group" aria-label="Explore individual looks" fillRule="evenodd">
          {/* Inset photos share their outline with the corresponding tap target. */}
          {items.map(look => {
            if (!("photo" in look) || !look.photo) return null;
            const clipId = `${boardId}-${look.file}`;
            return (
              <g key={look.file} aria-hidden="true" pointerEvents="none">
                <clipPath id={clipId}><path d={look.shape} /></clipPath>
                <image
                  href={`/wedding/looks/${look.file}.webp`}
                  {...look.photo}
                  preserveAspectRatio="xMidYMin slice"
                  clipPath={`url(#${clipId})`}
                />
              </g>
            );
          })}
          {items.map(({ file, label, shape }, index) => (
            <path
              key={file}
              d={shape}
              role="button"
              tabIndex={0}
              aria-label={label}
              aria-haspopup="dialog"
              className={preview?.index === index ? "is-previewed" : undefined}
              onPointerEnter={event => {
                if (event.pointerType !== "touch") {
                  setPreview({ index, below: event.clientY < window.innerHeight / 2 });
                }
              }}
              onPointerLeave={() => setPreview(null)}
              onFocus={event => {
                if (event.target.matches(":focus-visible")) {
                  const rect = event.currentTarget.getBoundingClientRect();
                  setPreview({ index, below: rect.top + rect.bottom < window.innerHeight });
                }
              }}
              onBlur={() => setPreview(null)}
              onClick={event => open(index, event.detail > 0)}
              onKeyDown={event => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  open(index);
                }
              }}
            />
          ))}
        </svg>
      </div>
      <figcaption>
        <span className="attire-hover-tip">Hover to preview or click to explore each look.</span>
        <span className="attire-tap-tip">Tap a look to see it up close.</span>
      </figcaption>

      {preview !== null && (
        <div className="attire-preview" data-below={preview.below} aria-hidden="true">
          <LookPhoto look={items[preview.index]} />
        </div>
      )}

      <dialog
        ref={dialog}
        aria-label="Outfit gallery"
        className="attire-gallery"
        onClose={() => setPreview(null)}
        onClick={event => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        onKeyDown={event => {
          event.currentTarget.removeAttribute("data-pointer-open");
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
      >
        <button className="attire-close" aria-label="Close gallery" type="button" onClick={() => dialog.current?.close()} />
        <div
          className="attire-viewer"
          onTouchStart={event => {
            const touch = event.touches[0];
            swipeStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchEnd={event => {
            const start = swipeStart.current;
            swipeStart.current = null;
            if (!start) return;
            const touch = event.changedTouches[0];
            const dx = touch.clientX - start.x;
            const dy = touch.clientY - start.y;
            if (Math.abs(dx) > Math.max(48, Math.abs(dy))) step(dx < 0 ? 1 : -1);
          }}
        >
          {selected !== null && <LookPhoto look={items[selected]} />}
        </div>
        <div className="attire-controls">
          <button type="button" aria-label="Previous look" onClick={() => step(-1)} />
          <span aria-live="polite" aria-atomic="true">
            {selected !== null && <><span className="sr-only">{items[selected].label}, </span>{selected + 1} / {items.length}</>}
          </span>
          <button type="button" aria-label="Next look" onClick={() => step(1)} />
        </div>
      </dialog>
    </figure>
  );
}
