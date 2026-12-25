"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const EMPTY_SERIES = Array.from({ length: 10 }, (_, idx) => {
  const d = new Date();
  d.setDate(d.getDate() - (9 - idx) * 3);
  return {
    date: d.toISOString().slice(0, 10),
    revenue: 0,
  };
});

export function RevenueChart() {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={EMPTY_SERIES} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="zahraRevenueFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#794823" stopOpacity={0.28} />
              <stop offset="95%" stopColor="#794823" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#D2BCA3" strokeDasharray="3 3" strokeOpacity={0.45} />
          <XAxis dataKey="date" tick={{ fill: "#75685D", fontSize: 11 }} axisLine={false} />
          <YAxis
            tickFormatter={(v) => `₹${v}`}
            tick={{ fill: "#75685D", fontSize: 11 }}
            axisLine={false}
          />
          <Tooltip
            formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"]}
            contentStyle={{
              backgroundColor: "#FAF7F2",
              borderColor: "#D2BCA3",
              borderRadius: "2px",
              fontSize: "12px",
            }}
          />
          <Area
            type="monotone"
            dataKey="revenue"
            stroke="#794823"
            strokeWidth={2.25}
            fill="url(#zahraRevenueFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
