import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CdfStyleTemperatureChart } from './CdfStyleTemperatureChart';

describe(CdfStyleTemperatureChart.name, () => {
  it('should render the empty state when there are no points', () => {
    render(
      <CdfStyleTemperatureChart
        title="Temperature"
        description="No data"
        points={[]}
        emptyMessage="No temperature data available."
      />,
    );

    expect(screen.getByRole('heading', { name: 'Temperature' })).toBeInTheDocument();
    expect(screen.getByText('No temperature data available.')).toBeInTheDocument();
  });

  it('should render the chart when points are available', () => {
    render(
      <CdfStyleTemperatureChart
        title="Historical temperature"
        points={[
          { date: '2024-03-01', value: 12 },
          { date: '2024-04-01', value: 18 },
          { date: '2024-05-01', value: 22 },
        ]}
      />,
    );

    expect(screen.getByRole('img', { name: 'Historical temperature' })).toBeInTheDocument();
    expect(screen.getByText(/Suitable range/)).toBeInTheDocument();
  });
});
