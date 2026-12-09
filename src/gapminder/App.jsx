import gapplot from './Gapplot.jsx';
import { data } from './data';

function App() {
  return (
    <div className="App">
      <Gapplot 
        data={data}
        title="Gapminder data"
      />
    </div>
  );
}
export default App;