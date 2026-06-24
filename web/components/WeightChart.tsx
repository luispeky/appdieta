"use client";

import { formatDateShort } from "@/lib/utils";

type Point = { date: string; weight: number };

export default function WeightChart({
  data,
  goal,
  height = 220,
}: {
  data: Point[];
  goal?: number | null;
  height?: number;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-slate-400">
        Sem registros de peso ainda.
      </div>
    );
  }

  const W = 600;
  const H = height;
  const padX = 38;
  const padY = 24;

  const weights = data.map((d) => d.weight);
  const values = goal != null ? [...weights, goal] : weights;
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const range = max - min;
  min -= range * 0.12;
  max += range * 0.12;

  const x = (i: number) =>
    data.length === 1 ? W / 2 : padX + (i / (data.length - 1)) * (W - padX * 2);
  const y = (v: number) => padY + (1 - (v - min) / (max - min)) * (H - padY * 2);

  const linePath = data
    .map((d, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(d.weight).toFixed(1)}`)
    .join(" ");
  const areaPath =
    `M ${x(0).toFixed(1)} ${(H - padY).toFixed(1)} ` +
    data.map((d, i) => `L ${x(i).toFixed(1)} ${y(d.weight).toFixed(1)}`).join(" ") +
    ` L ${x(data.length - 1).toFixed(1)} ${(H - padY).toFixed(1)} Z`;

  const goalY = goal != null ? y(goal) : null;
  const labelStep = Math.ceil(data.length / 6);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height }}>
      <defs>
        <linearGradient id="wgrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* grid horizontal */}
      {[0, 0.5, 1].map((t) => (
        <line
          key={t}
          x1={padX}
          x2={W - padX}
          y1={padY + t * (H - padY * 2)}
          y2={padY + t * (H - padY * 2)}
          stroke="#e2e8f0"
          strokeWidth={1}
        />
      ))}

      {goalY != null && (
        <>
          <line
            x1={padX}
            x2={W - padX}
            y1={goalY}
            y2={goalY}
            stroke="#f59e0b"
            strokeWidth={1.5}
            strokeDasharray="5 4"
          />
          <text x={W - padX} y={goalY - 5} textAnchor="end" className="fill-carb text-[11px] font-medium">
            meta {goal} kg
          </text>
        </>
      )}

      <path d={areaPath} fill="url(#wgrad)" />
      <path d={linePath} fill="none" stroke="#10b981" strokeWidth={2.5} strokeLinejoin="round" />

      {data.map((d, i) => (
        <g key={d.date}>
          <circle cx={x(i)} cy={y(d.weight)} r={3.5} fill="#fff" stroke="#10b981" strokeWidth={2} />
          {i % labelStep === 0 && (
            <text x={x(i)} y={H - 6} textAnchor="middle" className="fill-slate-400 text-[10px]">
              {formatDateShort(d.date)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}
