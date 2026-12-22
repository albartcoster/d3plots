import { scaleLinear, scaleSqrt, min, max,schemeTableau10,scaleOrdinal } from "d3";
import { AxisBottom } from "../AxisBottom";
import { AxisLeft } from "../AxisLeft";

const MARGIN = { top: 40, right: 20, bottom: 50, left: 50 };
const width = 600;
const height = 400;

function Gapplot({ data, title }) {
  const boundsWidth = width - MARGIN.left - MARGIN.right;
  const boundsHeight = height - MARGIN.top - MARGIN.bottom;

  const xScale = scaleLinear()
  .domain([0, max(data, d => d.gdpPercap)])
  .range([0, boundsWidth]);
  const yScale = scaleLinear()
  .domain([min(data, d => d.lifeExp), max(data, d => d.lifeExp)])
  .range([boundsHeight, 0]);
  const radiusScale = scaleSqrt()
  .domain([0, max(data, d => d.pop)]) 
  .range([0, 40]);    
  const colorScale = scaleOrdinal()
    .domain(data.map(d => d.continent))
    .range(schemeTableau10);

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
            label={"GDP per Capita"}
          />
        </g>
        <AxisLeft
          yScale={yScale}
          pixelsPerTick={60}
          boundsWidth={boundsWidth}
          label={"Life Expectancy"}
        />
        {data.map((d, i) => (
          <circle
            key={i}
            cx={xScale(d.gdpPercap)}
            cy={yScale(d.lifeExp)}
            r={radiusScale(d.pop)}
            fill={colorScale(d.continent)}
            opacity={0.3}
          />
        ))}
      </g>
    </svg>
  );
}

export default Gapplot;
