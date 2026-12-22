import { useRef } from "react";
import { useDimensions } from "./use-dimensions";
import { scaleLinear, scaleBand, max, sum } from "d3";
import { AxisBottom } from "../AxisBottom";

const MARGIN = { top: 40, right: 20, bottom: 50, left: 120 };

const TOP_N = 10;

const EnergyBarChart = ({ rdata, width, height, energyTypes }) => {
  const boundsWidth = width - MARGIN.left - MARGIN.right;
  const boundsHeight = height - MARGIN.top - MARGIN.bottom;

  // Total energy consumption per country in the most recent year,
  // keeping only the top N countries (excluding aggregates like "World").
  const latestYear = max(rdata, d => d.year);
  const data = rdata
    .filter(d => d.year === latestYear && d.country !== "World")
    .map(d => ({
      country: d.country,
      total: sum(energyTypes, t => d[t]),
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, TOP_N);

  const xScale = scaleLinear()
    .domain([0, max(data, d => d.total)])
    .range([0, boundsWidth]);

  const yScale = scaleBand()
    .domain(data.map(d => d.country))
    .range([0, boundsHeight])
    .padding(0.2);

  return (
    <svg width={width} height={height}>
      <text x={width / 2} y={20} fontSize={14} textAnchor="middle">
        Top {TOP_N} Energy Consumers in {latestYear} (TWh)
      </text>
      <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
        <g transform={`translate(0, ${boundsHeight})`}>
          <AxisBottom
            xScale={xScale}
            pixelsPerTick={60}
            boundsHeight={boundsHeight}
            label={"Energy consumption (TWh)"}
          />
        </g>
        {data.map(d => (
          <g key={d.country}>
            <rect
              x={0}
              y={yScale(d.country)}
              width={xScale(d.total)}
              height={yScale.bandwidth()}
              fill="#69b3a2"
              opacity={0.85}
            />
            {/* Country label left of each bar */}
            <text
              x={-8}
              y={yScale(d.country) + yScale.bandwidth() / 2}
              fontSize={10}
              textAnchor="end"
              dominantBaseline="middle"
            >
              {d.country}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

export const ResponsiveEnergyBarChart = (props) => {
  const chartRef = useRef(null);
  const chartSize = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: 300, position: "relative" }}>
      {chartSize.width > 0 && (
        <div style={{ position: "absolute", top: 0, left: 0 }}>
          <EnergyBarChart rdata={props.rdata}
          energyTypes={props.ENERGY_TYPES}
          width={chartSize.width}
          height={chartSize.height} />
        </div>
      )}
    </div>
  );
};
