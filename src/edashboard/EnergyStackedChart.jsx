import { useRef } from "react";
import { area, max, min, scaleLinear, stack } from "d3";
import { useDimensions } from "./use-dimensions";
import { AxisBottom } from "../AxisBottom";
import { AxisLeft } from "../AxisLeft";

const MARGIN = { top: 40, right: 20, bottom: 50, left: 50 };

const EnergyStackedChart = ({ rdata, width, height, energyTypes, colorScale }) => {
  const boundsWidth = Math.max(0, width - MARGIN.left - MARGIN.right);
  const boundsHeight = Math.max(0, height - MARGIN.top - MARGIN.bottom);

  // The dataset contains individual countries plus a precomputed World
  // aggregate. Sum the countries ourselves and skip World so it is not
  // counted twice.
  const countryData = rdata.filter((d) => d.country !== "World");

  // Combine the rows into one object per year for D3's stack generator.
  const data = Object.values(
    countryData.reduce((acc, d) => {
      if (!acc[d.year]) {
        acc[d.year] = { year: d.year };
        energyTypes.forEach((type) => {
          acc[d.year][type] = 0;
        });
      }
      energyTypes.forEach((type) => {
        acc[d.year][type] += Number(d[type]) || 0;
      });
      return acc;
    }, {})
  ).sort((a, b) => a.year - b.year);

  const xScale = scaleLinear()
    .domain([min(data, (d) => d.year) ?? 0, max(data, (d) => d.year) ?? 1])
    .range([0, boundsWidth]);

  const stackedData = stack().keys(energyTypes)(data);
  const yMax = max(data, (d) =>
    energyTypes.reduce((total, type) => total + d[type], 0)
  ) ?? 0;
  const yScale = scaleLinear()
    .domain([0, yMax || 1])
    .range([boundsHeight, 0])
    .nice();

  const areaGenerator = area()
    .x((d) => xScale(d.data.year))
    .y0((d) => yScale(d[0]))
    .y1((d) => yScale(d[1]));

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label="Stacked area chart of energy consumption by source over time"
    >
      <text x={width / 2} y={20} fontSize={14} textAnchor="middle">
        Energy consumption by source over time (TWh)
      </text>
      <g transform={`translate(${MARGIN.left}, ${MARGIN.top})`}>
        <g transform={`translate(0, ${boundsHeight})`}>
          <AxisBottom
            xScale={xScale}
            pixelsPerTick={60}
            boundsHeight={boundsHeight}
            label="Year"
          />
        </g>
        <AxisLeft
          yScale={yScale}
          pixelsPerTick={60}
          boundsWidth={boundsWidth}
          label="Energy consumption (TWh)"
        />
        {stackedData.map((series) => (
          <path
            key={series.key}
            d={areaGenerator(series)}
            fill={colorScale(series.key)}
            fillOpacity={0.85}
            stroke={colorScale(series.key)}
            strokeWidth={1}
          >
            <title>{series.key.replaceAll("_", " ")}</title>
          </path>
        ))}
      </g>
    </svg>
  );
};

export const ResponsiveEnergyStackedChart = (props) => {
  const chartRef = useRef(null);
  const chartSize = useDimensions(chartRef);
  const energyTypes = props.ENERGY_TYPES;

  return (
    <div style={{ width: "100%" }}>
      <div
        ref={chartRef}
        style={{ width: "100%", height: 300, position: "relative" }}
      >
        {chartSize.width > 0 && (
          <div style={{ position: "absolute", top: 0, left: 0 }}>
            <EnergyStackedChart
              rdata={props.rdata}
              energyTypes={energyTypes}
              colorScale={props.colorScale}
              width={chartSize.width}
              height={chartSize.height}
            />
          </div>
        )}
      </div>
    </div>
  );
};
