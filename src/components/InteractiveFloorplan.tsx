"use client";

import { useState } from "react";
import { FloorplanRoom } from "@/lib/types";

export function InteractiveFloorplan({
  rooms,
  floorplanImageUrl,
  title,
  sqft,
}: {
  rooms?: FloorplanRoom[];
  floorplanImageUrl?: string;
  title: string;
  sqft: number | null;
}) {
  const [activeRoom, setActiveRoom] = useState<string | null>(null);

  if (floorplanImageUrl) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-4">
        <img
          src={floorplanImageUrl}
          alt={`Floorplan for ${title}`}
          className="w-full max-h-[520px] object-contain mx-auto rounded-lg"
        />
      </div>
    );
  }

  const ground = (rooms || []).filter((r) => r.floor === "Ground");
  const first = (rooms || []).filter((r) => r.floor === "First");

  if (!rooms || rooms.length === 0) {
    return (
      <div className="bg-slate-50 rounded-2xl border border-dashed border-slate-300 p-10 text-center">
        <p className="font-semibold text-slate-800">Floorplan available on request</p>
        <p className="text-sm text-slate-500 mt-1">
          A floorplan for this property is available on request — call 07523 402437.
        </p>
      </div>
    );
  }

  const renderFloor = (label: string, floorRooms: FloorplanRoom[]) => (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-3">{label}</p>
      <svg viewBox="0 0 270 270" className="w-full h-auto max-w-[320px] mx-auto">
        <rect x="8" y="8" width="254" height="254" rx="8" fill="#f8fafc" stroke="#0f172a" strokeWidth="2.5" />
        {floorRooms.map((room) => {
          const selected = activeRoom === room.name;
          return (
            <g
              key={room.name}
              onMouseEnter={() => setActiveRoom(room.name)}
              onMouseLeave={() => setActiveRoom(null)}
              onClick={() => setActiveRoom(room.name)}
              className="cursor-pointer"
            >
              <rect
                x={room.x}
                y={room.y}
                width={room.w}
                height={room.h}
                rx="4"
                fill={selected ? "#d9f99d" : "#ffffff"}
                stroke={selected ? "#14532d" : "#64748b"}
                strokeWidth={selected ? "2" : "1.2"}
              />
              <text
                x={room.x + room.w / 2}
                y={room.y + room.h / 2 - 5}
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="700"
                fill="#0f172a"
              >
                {room.name}
              </text>
              <text
                x={room.x + room.w / 2}
                y={room.y + room.h / 2 + 10}
                textAnchor="middle"
                fontSize="8.5"
                fill="#475569"
              >
                {room.dimensions}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
        <span>Illustrative Sample Floorplan · {sqft != null ? `Approx. ${sqft.toLocaleString()} sq ft total` : "Floor area available on request"}</span>
        {activeRoom && (
          <span className="font-semibold text-emerald-900">Selected: {activeRoom}</span>
        )}
      </div>
      <div className={`grid grid-cols-1 ${first.length > 0 ? "md:grid-cols-2" : ""} gap-4`}>
        {renderFloor("Ground Floor", ground)}
        {first.length > 0 && renderFloor("First Floor", first)}
      </div>
    </div>
  );
}
