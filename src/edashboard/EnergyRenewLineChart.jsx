import { useRef } from "react";
import { useDimensions } from "./use-dimensions";
import { scaleLinear, max, min, line } from "d3";
import { AxisBottom } from "../AxisBottom";
import { AxisLeft } from "../AxisLeft";

const MARGIN = { top: 40, right: 20, bottom: 50, left: 50 };



const RenewableEnergyLineChart = ({ rdata,
   width,
   height,
   energyTypes,
   colorScale,
   title = "Renewable energy consumption over time (TWh)" }) => {
  const boundsWidth = width - MARGIN.left - MARGIN.right;
  const boundsHeight = height - MARGIN.top - MARGIN.bottom;

  const data = Object.values(
  rdata.reduce((acc, d) => {
    if (!acc[d.year]) {
      acc[d.year] = { year: d.year };
      energyTypes.forEach(t => (acc[d.year][t] = 0));
    }
    energyTypes.forEach(t => (acc[d.year][t] += d[t]));
    return acc;
  }, {})
).sort((a, b) => a.year - b.year);

  const xScale = scaleLinear()
    .domain([min(data, d => d.year), max(data, d => d.year)])
    .range([0, boundsWidth]);
  const yScale = scaleLinear()
    .domain([0, max(data, d => max(energyTypes, t => d[t]))])
    .range([boundsHeight, 0]);

  const lineGenerator = line()
    .x(d => xScale(d.year))
    .y(d => yScale(d.value));

  return (
    <svg width={width} height={height}>
      <text x={width / 2} y={20} fontSize={14} textAnchor="middle">
        {title}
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
        {energyTypes.map(type => (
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
          <RenewableEnergyLineChart rdata={props.rdata}
          energyTypes={props.ENERGY_TYPES}
          colorScale={props.colorScale}
          title={props.title}
          width={chartSize.width}
          height={chartSize.height} />
        </div>
      )}
    </div>
  );
};
