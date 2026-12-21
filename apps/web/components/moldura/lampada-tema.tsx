'use client';

import { useTheme } from 'next-themes';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { moldura } from '@/lib/copy/moldura';
import { cn } from '@/lib/utils';

const ESCALA = 0.3;
const PUXAO_PARA_TROCAR = 16;
const PUXAO_MAXIMO = 36;
const ARRASTO_MINIMO = 4;
const RIGIDEZ = 30;
const AMORTECIMENTO = 1.1;
const ANGULO_MAXIMO = 1.1;
const EMPURRAO_DO_MOUSE = 0.012;
const EMPURRAO_INICIAL = 0.9;
const PASSO_DA_FISICA = 1 / 120;

const CORDA =
  'M260 -140 L260 140 C260 175 292 178 298 205 C304 236 276 252 256 246 C232 239 226 210 242 196 C258 182 280 196 276 222 C273 243 260 252 260 280 L260 300';

class Pendulo {
  angulo = 0;
  velocidade = 0;
  private quadro: number | null = null;
  private ultimo = 0;

  constructor(private readonly alvo: HTMLElement) {}

  desenhar() {
    this.alvo.style.transform = `rotate(${this.angulo}rad)`;
  }

  soltar() {
    if (this.quadro !== null) return;
    this.ultimo = performance.now();
    this.quadro = requestAnimationFrame(this.passo);
  }

  parar() {
    if (this.quadro !== null) cancelAnimationFrame(this.quadro);
    this.quadro = null;
  }

  private passo = (agora: number) => {
    let restante = Math.min((agora - this.ultimo) / 1000, 0.25);
    this.ultimo = agora;
    while (restante > 0) {
      const dt = Math.min(restante, PASSO_DA_FISICA);
      const aceleracao = -RIGIDEZ * Math.sin(this.angulo) - AMORTECIMENTO * this.velocidade;
      this.velocidade += aceleracao * dt;
      this.angulo += this.velocidade * dt;
      restante -= dt;
    }
    if (Math.abs(this.angulo) < 0.0005 && Math.abs(this.velocidade) < 0.002) {
      this.angulo = 0;
      this.velocidade = 0;
      this.quadro = null;
      this.desenhar();
      return;
    }
    this.desenhar();
    this.quadro = requestAnimationFrame(this.passo);
  };
}

function limitar(valor: number, minimo: number, maximo: number) {
  return Math.min(Math.max(valor, minimo), maximo);
}

export function LampadaTema() {
  const { resolvedTheme, setTheme } = useTheme();
  const [puxao, setPuxao] = useState(0);
  const [arrastando, setArrastando] = useState(false);
  const [vezes, setVezes] = useState(0);
  const suporte = useRef<HTMLDivElement>(null);
  const balanco = useRef<HTMLDivElement>(null);
  const pendulo = useRef<Pendulo | null>(null);
  const pegada = useRef<{ distancia: number; x: number; y: number; tempo: number } | null>(null);
  const arrastou = useRef(false);

  useEffect(() => {
    if (!balanco.current) return;
    const simulacao = new Pendulo(balanco.current);
    pendulo.current = simulacao;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      simulacao.velocidade = EMPURRAO_INICIAL;
      simulacao.soltar();
    }
    return () => simulacao.parar();
  }, []);

  function pivo() {
    const caixa = suporte.current?.getBoundingClientRect();
    return caixa ? { x: caixa.left + caixa.width / 2, y: caixa.top } : { x: 0, y: 0 };
  }

  function trocar() {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light');
    setVezes((v) => v + 1);
  }

  function aoApertar(evento: PointerEvent<HTMLButtonElement>) {
    if (evento.button !== 0) return;
    evento.currentTarget.setPointerCapture(evento.pointerId);
    const centro = pivo();
    pegada.current = {
      distancia: Math.hypot(evento.clientX - centro.x, evento.clientY - centro.y),
      x: evento.clientX,
      y: evento.clientY,
      tempo: performance.now(),
    };
    arrastou.current = false;
    pendulo.current?.parar();
    if (pendulo.current) pendulo.current.velocidade = 0;
    setArrastando(true);
  }

  function aoMover(evento: PointerEvent<HTMLButtonElement>) {
    const p = pendulo.current;
    const g = pegada.current;
    if (!p) return;
    if (!g) {
      if (evento.pointerType === 'mouse') {
        p.velocidade -= evento.movementX * EMPURRAO_DO_MOUSE;
        p.soltar();
      }
      return;
    }
    if (Math.hypot(evento.clientX - g.x, evento.clientY - g.y) > ARRASTO_MINIMO) {
      arrastou.current = true;
    }
    const centro = pivo();
    const dx = evento.clientX - centro.x;
    const dy = Math.max(evento.clientY - centro.y, 1);
    const agora = performance.now();
    const novo = limitar(Math.atan2(-dx, dy), -ANGULO_MAXIMO, ANGULO_MAXIMO);
    const dt = Math.max((agora - g.tempo) / 1000, 1 / 240);
    p.velocidade = (novo - p.angulo) / dt;
    p.angulo = novo;
    g.tempo = agora;
    p.desenhar();
    setPuxao(limitar(Math.hypot(dx, dy) - g.distancia, 0, PUXAO_MAXIMO));
  }

  function aoSoltar() {
    if (!pegada.current) return;
    pegada.current = null;
    setArrastando(false);
    if (puxao >= PUXAO_PARA_TROCAR) trocar();
    setPuxao(0);
    const p = pendulo.current;
    if (p) {
      p.velocidade = limitar(p.velocidade, -12, 12);
      p.soltar();
    }
  }

  function aoClicar() {
    if (arrastou.current) {
      arrastou.current = false;
      return;
    }
    setPuxao(PUXAO_PARA_TROCAR);
    window.setTimeout(() => setPuxao(0), 160);
    if (pendulo.current) {
      pendulo.current.velocidade += 1.2;
      pendulo.current.soltar();
    }
    trocar();
  }

  const movimento = {
    transform: `translateY(${puxao / ESCALA}px)`,
    transition: arrastando ? 'none' : 'transform 650ms cubic-bezier(0.34, 1.9, 0.5, 1)',
  };

  return (
    <div className="relative w-9 shrink-0 self-stretch">
      <div ref={suporte} className="pointer-events-none absolute top-full left-0 h-34 w-9">
        <div ref={balanco} className="relative origin-top">
          <svg
            width="36"
            height="135"
            viewBox="200 0 120 450"
            aria-hidden
            className="block overflow-visible"
          >
            <defs>
              <radialGradient id="lampada-brilho">
                <stop offset="0%" style={{ stopColor: 'var(--lampada-luz)', stopOpacity: 0.55 }} />
                <stop
                  offset="35%"
                  style={{ stopColor: 'var(--lampada-luz-quente)', stopOpacity: 0.18 }}
                />
                <stop
                  offset="100%"
                  style={{ stopColor: 'var(--lampada-luz-quente)', stopOpacity: 0 }}
                />
              </radialGradient>
              <radialGradient id="lampada-vidro-aceso" cx="50%" cy="45%" r="60%">
                <stop offset="0%" style={{ stopColor: 'var(--lampada-vidro-centro)' }} />
                <stop offset="45%" style={{ stopColor: 'var(--lampada-vidro-meio)' }} />
                <stop offset="100%" style={{ stopColor: 'var(--lampada-vidro-borda)' }} />
              </radialGradient>
              <clipPath id="lampada-corte">
                <rect x="-1000" y="0" width="3000" height="3000" />
              </clipPath>
              <filter id="lampada-fulgor" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="2.5" result="borrado" />
                <feMerge>
                  <feMergeNode in="borrado" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <g clipPath="url(#lampada-corte)">
              <g style={movimento}>
                <g
                  key={vezes}
                  className={cn('opacity-100 dark:opacity-0', vezes > 0 && 'lampada-acende')}
                >
                  <circle cx="260" cy="390" r="240" fill="url(#lampada-brilho)" />
                </g>

                <path
                  d={CORDA}
                  fill="none"
                  stroke="var(--lampada-corda)"
                  strokeWidth="10"
                  strokeLinecap="round"
                />
                <path
                  d={CORDA}
                  fill="none"
                  stroke="var(--lampada-corda-escura)"
                  strokeWidth="10"
                  strokeDasharray="7 7"
                  strokeOpacity="0.6"
                />

                <rect x="247" y="294" width="26" height="28" rx="7" fill="var(--lampada-corda)" />
                <path
                  d="M249 300 H271 M249 306 H271 M249 312 H271 M249 318 H271"
                  stroke="var(--lampada-corda-escura)"
                  strokeWidth="2"
                />
                <rect x="250" y="320" width="20" height="12" rx="2" fill="var(--lampada-metal)" />
                <rect
                  x="252"
                  y="331"
                  width="16"
                  height="14"
                  rx="3"
                  fill="white"
                  fillOpacity="0.08"
                  stroke="var(--subtitle)"
                  strokeOpacity="0.35"
                />

                <g className="opacity-0 dark:opacity-100">
                  <circle
                    cx="260"
                    cy="390"
                    r="48"
                    fill="white"
                    fillOpacity="0.06"
                    stroke="var(--muted-foreground)"
                    strokeOpacity="0.6"
                    strokeWidth="4"
                  />
                  <path
                    d="M250 345 V384 M270 345 V384 M250 384 L253.3 376 L256.6 384 L260 376 L263.3 384 L266.6 376 L270 384"
                    fill="none"
                    stroke="var(--lampada-filamento-apagado)"
                    strokeWidth="4"
                    strokeLinejoin="round"
                  />
                  <ellipse cx="243" cy="372" rx="8" ry="14" fill="white" fillOpacity="0.12" />
                </g>

                <g
                  key={`vidro-${vezes}`}
                  className={cn('opacity-100 dark:opacity-0', vezes > 0 && 'lampada-acende')}
                >
                  <circle
                    cx="260"
                    cy="390"
                    r="48"
                    fill="url(#lampada-vidro-aceso)"
                    fillOpacity="0.92"
                    stroke="var(--lampada-vidro-meio)"
                    strokeWidth="4"
                  />
                  <path
                    d="M250 345 V384 M270 345 V384 M250 384 L253.3 376 L256.6 384 L260 376 L263.3 384 L266.6 376 L270 384"
                    fill="none"
                    stroke="var(--lampada-filamento)"
                    strokeWidth="4"
                    strokeLinejoin="round"
                    filter="url(#lampada-fulgor)"
                  />
                  <ellipse cx="243" cy="372" rx="8" ry="14" fill="white" fillOpacity="0.5" />
                </g>
              </g>
            </g>
            <rect x="232" y="0" width="56" height="14" rx="3" fill="var(--lampada-metal)" />
            <rect x="252" y="12" width="16" height="16" rx="2" fill="var(--lampada-metal)" />
          </svg>

          <button
            type="button"
            aria-label={moldura.lamp}
            title={moldura.lamp}
            onPointerDown={aoApertar}
            onPointerMove={aoMover}
            onPointerUp={aoSoltar}
            onPointerCancel={aoSoltar}
            onClick={aoClicar}
            style={{ ...movimento, transform: `translateY(${puxao}px)` }}
            className="pointer-events-auto absolute top-13 left-0 h-21 w-9 cursor-grab touch-none rounded-full active:cursor-grabbing"
          />
        </div>
      </div>
    </div>
  );
}
