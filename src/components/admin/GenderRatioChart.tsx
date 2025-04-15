
import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";

interface GenderRatioChartProps {
  maleCount: number;
  femaleCount: number;
}

const GenderRatioChart: React.FC<GenderRatioChartProps> = ({ maleCount, femaleCount }) => {
  const data = [
    { name: "Male", value: maleCount },
    { name: "Female", value: femaleCount },
  ];

  const COLORS = ["#0088FE", "#FF8042"];

  return (
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          fill="#8884d8"
          paddingAngle={5}
          dataKey="value"
          label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => [`${value} users`, ""]} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
};

export default GenderRatioChart;
