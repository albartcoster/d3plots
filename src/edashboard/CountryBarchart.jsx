import { useRef } from "react";
import { useDimensions } from "./use-dimensions";
import { scaleLinear, max, min, line, scaleOrdinal, schemeTableau10 } from "d3";
import { data } from './data';
import { AxisBottom } from "../AxisBottom";
import { AxisLeft } from "../AxisLeft";

const MARGIN = { top: 40, right: 20, bottom: 50, left: 50 };

const NON_ENERGY_KEYS = new Set(["country", "year", "primary_energy"]);
export const ENERGY_TYPES = Object.keys(data[0]).filter(e => !NON_ENERGY_KEYS.has(e));

const colorScale = scaleOrdinal(ENERGY_TYPES, schemeTableau10);

const EnergyLineChart = ({ data, width, height }) => {
  const boundsWidth = width - MARGIN.left - MARGIN.right;
  const boundsHeight = height - MARGIN.top - MARGIN.bottom;

  const xScale = scaleLinear()
    .domain([min(data, d => d.year), max(data, d => d.year)])
    .range([0, boundsWidth]);
  const yScale = scaleLinear()
    .domain([0, max(data, d => max(ENERGY_TYPES, t => d[t]))])
    .range([boundsHeight, 0]);

  const lineGenerator = line()
    .x(d => xScale(d.year))
    .y(d => yScale(d.value));

  return (
    <svg width={width} height={height}>
      <text x={width / 2} y={20} fontSize={14} textAnchor="middle">
        Energy Consumption Over Time (TWh)
      </text>
      <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
        <g transform={`translate(0, ${boundsHeight})`}>
          <AxisBottom
            xScale={xScale}
            pixelsPerTick={60}
            boundsHeight={boundsHeight}
            label={"Year"}
          />
        </g>
        <AxisLeft
          yScale={yScale}
          pixelsPerTick={60}
          boundsWidth={boundsWidth}
          label={"Primary energy (TWh)"}
        />
        {ENERGY_TYPES.map(type => (
          <path
            key={type}
            d={lineGenerator(
              data.map(d => ({ year: d.year, value: d[type] }))
            )}
            fill="none"
            stroke={colorScale(type)}
            strokeWidth={2}
          />
        ))}
        {/* Legend */}
        {ENERGY_TYPES.map((type, i) => (
          <g key={type} transform={`translate(10, ${10 + i * 15})`}>
            <rect width={10} height={10} fill={colorScale(type)} />
            <text x={14} y={9} fontSize={10}>
              {type.replace("_", " ")}
            </text>
          </g>
        ))}
      </g>
    </svg>
  );
}

export const ResponsiveEnergyLineChart = (props) => {
  const chartRef = useRef(null);
  const chartSize = useDimensions(chartRef);

  return (
    <div ref={chartRef} style={{ width: "100%", height: 300, position: "relative" }}>
      {chartSize.width > 0 && (
        <div style={{ position: "absolute", top: 0, left: 0 }}>
          <EnergyLineChart data={props.data} width={chartSize.width} height={chartSize.height} />
        </div>
      )}
    </div>
  );
};
