import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { InfoTooltip } from './InfoTooltip';

interface ScoreChartProps {
  score: number;
  label: string;
  color: string;
  description: string;
}

const ScoreChart: React.FC<ScoreChartProps> = ({ score, label, color, description }) => {
  const data = [{ name: 'score', value: score, fill: color }];

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl shadow-sm border border-gray-100 relative">
      <div className="absolute top-3 right-3">
        <InfoTooltip text={description} />
      </div>
      <div className="relative w-32 h-32">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart 
            cx="50%" 
            cy="50%" 
            innerRadius="70%" 
            outerRadius="100%" 
            barSize={10} 
            data={data} 
            startAngle={90} 
            endAngle={-270}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, 100]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background
              dataKey="value"
              cornerRadius={30}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-2xl font-bold text-gray-800">{score}</span>
        </div>
      </div>
      <span className="mt-2 text-sm font-medium text-gray-500">{label}</span>
    </div>
  );
};

export default ScoreChart;
