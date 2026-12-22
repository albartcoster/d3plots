import { useRef } from "react";
import { pie, arc, max } from "d3";
import { useDimensions } from "./use-dimensions";

const MARGIN = { top: 40, bottom: 10, side: 20 };

const EnergyDonutChart = ({ rdata, width, height, energyTypes, colorScale, title }) => {
  // The dataset contains individual countries plus a precomputed World
  // aggregate. Sum the countries ourselves and skip World so it is not
  // counted twice.
  const countryData = rdata.filter((d) => d.country !== "World");
  const lastYear = max(countryData, (d) => d.year);
  const rowsLastYear = countryData.filter((d) => d.year === lastYear);

  const totals = energyTypes
    .map((type) => ({
      type,
      value: rowsLastYear.reduce((sum, d) => sum + (Number(d[type]) || 0), 0),
    }))
    .filter((d) => d.value > 0);
  const grandTotal = totals.reduce((sum, d) => sum + d.value, 0);

  const cx = width / 2;
  const cy = MARGIN.top + (height - MARGIN.top - MARGIN.bottom) / 2;
  const radius =
    Math.min(width - 2 * MARGIN.side, height - MARGIN.top - MARGIN.bottom) / 2;

  const pieGenerator = pie().value((d) => d.value).sort(null);
  const arcGenerator = arc()
    .innerRadius(radius * 0.6)
    .outerRadius(radius);
  const arcs = pieGenerator(totals);

  return (
    <svg
      width={width}
      height={height}
      role="img"
      aria-label="Donut chart of energy consumption by source"
    >
      <text x={cx} y={20} fontSize={14} textAnchor="middle">
        {title}
      </text>
      <g transform={`translate(${cx}, ${cy})`}>
        {arcs.map((d) => (
          <path
            key={d.data.type}
            d={arcGenerator(d)}
            fill={colorScale(d.data.type)}
            fillOpacity={0.85}
            stroke="white"
            strokeWidth={1}
          >
            <title>{`${d.data.type.replaceAll("_", " ")}: ${d.data.value.toLocaleString(undefined, { maximumFractionDigits: 0 })} TWh`}</title>
          </path>
        ))}
        <text textAnchor="middle" fontSize={18} fontWeight="bold" y={5}>
          {lastYear}
        </text>
        <text textAnchor="middle" fontSize={11} y={22}>
          {grandTotal.toLocaleString(undefined, { maximumFractionDigits: 0 })} TWh
        </text>
      </g>
    </svg>
  );
};

export const ResponsiveEnergyDonutChart = (props) => {
  const chartRef = useRef(null);
  const chartSize = useDimensions(chartRef);

  return (
    <div style={{ width: "100%" }}>
      <div
        ref={chartRef}
        style={{ width: "100%", height: 300, position: "relative" }}
      >
        {chartSize.width > 0 && (
          <div style={{ position: "absolute", top: 0, left: 0 }}>
            <EnergyDonutChart
              rdata={props.rdata}
              energyTypes={props.ENERGY_TYPES}
              colorScale={props.colorScale}
              title={props.title}
              width={chartSize.width}
              height={chartSize.height}
            />
          </div>
        )}
      </div>
    </div>
  );
};
