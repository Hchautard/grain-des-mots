"use client";

import { useEffect, useRef, useState } from "react";
import { chakra, spectral } from "@/lib/fonts";
import type { FeaturedBook } from "./createBookScene";
import styles from "./BookStage.module.css";

type Status = "loading" | "ready" | "fallback";

/** Coupe le titre en lignes courtes pour la page dessinée de secours. */
function wrapTitle(title: string, max: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of title.split(" ")) {
    if (line && (line + " " + word).length > max) {
      lines.push(line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Le livre 3D de l'accueil. Le canvas est décoratif : son contenu
 * (la page de titre) existe aussi en texte pour les lecteurs d'écran,
 * et un dessin fixe le remplace quand WebGL n'est pas disponible.
 */
export default function BookStage({ book, className }: { book: FeaturedBook; className?: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blockerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");

  useEffect(() => {
    let disposed = false;
    let dispose: (() => void) | undefined;

    async function init() {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      const blocker = blockerRef.current;
      if (!canvas || !container || !blocker) return;

      const probe = document.createElement("canvas");
      const gl = probe.getContext("webgl2") || probe.getContext("webgl");
      if (!gl) {
        setStatus("fallback");
        return;
      }
      // Le contexte d'essai ne sert plus : le navigateur n'en garde qu'un nombre limité.
      gl.getExtension("WEBGL_lose_context")?.loseContext();

      const sign = chakra.style.fontFamily;
      const read = spectral.style.fontFamily;
      try {
        await Promise.all([
          document.fonts.load(`500 64px ${sign}`),
          document.fonts.load(`italic 400 48px ${read}`),
        ]);
      } catch {
        /* le livre se dessine quand même avec les polices de secours */
      }

      const { createBookScene } = await import("./createBookScene");
      if (disposed) return;
      try {
        // Construite par étapes : la page reste réactive pendant ce temps (voir createBookScene).
        const scene = await createBookScene(
          {
            canvas,
            container,
            blocker,
            reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            fonts: { sign, read },
            book,
          },
          () => disposed,
        );
        if (disposed) {
          scene.dispose();
          return;
        }
        dispose = scene.dispose;
        setStatus("ready");
      } catch {
        // Abandonnée parce que le visiteur est parti : la scène s'est déjà libérée, il n'y a rien à afficher.
        if (!disposed) setStatus("fallback");
      }
    }

    init();
    return () => {
      disposed = true;
      dispose?.();
    };
  }, [book]);

  return (
    <figure ref={containerRef} className={[styles.stage, className].filter(Boolean).join(" ")} data-status={status}>
      <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />
      <div ref={blockerRef} className={styles.blocker} />
      {status === "fallback" && (
        <svg className={styles.fallback} viewBox="0 0 560 400" aria-hidden="true">
          <path d="M30 70 L280 52 L280 360 L30 372 Z" fill="#f7f2e7" />
          <path d="M280 52 L530 70 L530 372 L280 360 Z" fill="#f7f2e7" />
          <path d="M280 52 L280 360" stroke="#15120f" strokeOpacity="0.25" />
          <path d="M420 18 L470 22 L466 96 L416 92 Z" fill="#fbe26a" />
          <text fontFamily="var(--sign)" fontSize="14" fontWeight="500" fill="#15120f">
            <tspan x="318" y="120">{book.author}</tspan>
          </text>
          <text fontFamily="var(--read)" fontStyle="italic" fontSize="26" fill="#15120f">
            {wrapTitle(book.title, 15).map((line, i) => (
              <tspan key={line} x="318" y={162 + i * 30}>
                {line}
              </tspan>
            ))}
          </text>
          <text fontFamily="var(--read)" fontStyle="italic" fontSize="12" fill="#15120f" textAnchor="middle">
            <tspan x="155" y="270">Ce livre se trouve au 2 cours Gambetta,</tspan>
            <tspan x="155" y="288">le lundi de 14h à 19h,</tspan>
            <tspan x="155" y="306">du mardi au samedi de 10h à 19h.</tspan>
          </text>
          <text fontFamily="var(--sign)" fontSize="11" fontWeight="500" fill="#15120f">
            <tspan x="318" y="330">{book.publisher.toUpperCase()}</tspan>
          </text>
        </svg>
      )}
      <figcaption className="visually-hidden">
        Le coup de cœur du moment, «&nbsp;{book.title}&nbsp;» de {book.author} ({book.publisher}), s’ouvre sur sa
        page de titre&#8239;; un papier du comité de lectrices dépasse des pages.
      </figcaption>
    </figure>
  );
}
