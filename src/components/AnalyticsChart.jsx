import React from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler } from 'chart.js';
import { Card } from './UiKit';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler);

const AnalyticsChart = () => {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { grid: { display: false }, ticks: { display: false } },
      x: { grid: { display: false } }
    },
    elements: { point: { radius: 0 } },
  };

  const data = {
    labels: ['9A', '10A', '11A', '12P', '1P', '2P', '3P', '4P'],
    datasets: [{
      data: [15, 30, 65, 40, 20, 35, 80, 25],
      borderColor: '#2563EB',
      borderWidth: 2,
      backgroundColor: 'rgba(37, 99, 235, 0.05)',
      fill: true,
      tension: 0.4,
    }]
  };

  return (
    <Card className="h-64 flex flex-col">
      <h3 className="text-sm font-semibold text-[var(--text-sub)] mb-4">Traffic Prediction (Hourly)</h3>
      <div className="flex-grow">
        <Line data={data} options={options} />
      </div>
    </Card>
  );
};

export default AnalyticsChart;