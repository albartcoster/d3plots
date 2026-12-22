import { data } from './data';
import { ResponsiveEnergyStackedChart } from "./EnergyStackedChart";
import { ResponsiveEnergyBarChart } from "./EnergyBarChart";
import { ResponsiveEnergyLineChart } from "./EnergyRenewLineChart";
import { ResponsiveEnergyDonutChart } from "./EnergyDonutChart";
import { scaleOrdinal, schemeTableau10 } from "d3";

const NON_ENERGY_KEYS = new Set(["country", "year", "primary_energy"]);
const ENERGY_TYPES = Object.keys(data[0]).filter(e => !NON_ENERGY_KEYS.has(e));
const RENEWABLE_TYPES = new Set(["hydro", "solar", "wind", "biofuel", "other_renewable"]);
const RENEW_ENERGY_TYPES = ENERGY_TYPES.filter(e => RENEWABLE_TYPES.has(e));
const colorScale = scaleOrdinal(ENERGY_TYPES, schemeTableau10);

function EnergyLegend({ energyTypes, colorScale }) {
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "4px 16px",
        padding: "4px 8px",
        fontSize: 12,
      }}
      aria-label="Energy source legend"
    >
      {energyTypes.map((type) => (
        <span
          key={type}
          style={{ display: "inline-flex", alignItems: "center", gap: 5 }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 12,
              height: 12,
              backgroundColor: colorScale(type),
            }}
          />
          {type.replaceAll("_", " ")}
        </span>
      ))}
    </div>
  );
}

function Dashboard() {
  return (
    <div className="energy-dashboard" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", flex: 1, gap: 8 }}>
        {[1].map(i => (
          <div key={i} style={{ display: "flex", flex: 1, minWidth: 0, gap: 8 }}>
            <div className="chart-frame" style={{ flex: 2, minWidth: 0 }}>
              <ResponsiveEnergyStackedChart
                rdata={data}
                ENERGY_TYPES={ENERGY_TYPES}
                colorScale={colorScale}
              />
            </div>
            <div className="chart-frame" style={{ flex: 1, minWidth: 0 }}>
              <ResponsiveEnergyBarChart
                rdata={data}
                ENERGY_TYPES={ENERGY_TYPES}
              />
            </div>

          </div>
        ))}
      </div>
      <div style={{ display: "flex", flex: 1, gap: 8 }}>
        {[1].map(i => (
          <div key={i} style={{ display: "flex", flex: 1, minWidth: 0, gap: 8 }}>
            <div className="chart-frame" style={{ flex: 2, minWidth: 0 }}>
              <ResponsiveEnergyLineChart
                rdata={data}
                ENERGY_TYPES={RENEW_ENERGY_TYPES}
                colorScale={colorScale}
                title="Renewable Energy Consumption Over Time"
              />
            </div>
            <div className="chart-frame" style={{ flex: 1, minWidth: 0 }}>
              <ResponsiveEnergyDonutChart
                rdata={data}
                ENERGY_TYPES={ENERGY_TYPES}
                colorScale={colorScale}
                title="Energy mix, latest year (TWh)"
              />
            </div>
          </div>
        ))}
      </div>
      <EnergyLegend energyTypes={ENERGY_TYPES} colorScale={colorScale} />
    </div>
  );
}

export default Dashboard;
