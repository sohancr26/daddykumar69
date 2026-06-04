import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import BubbleSort from './pages/BubbleSort';
import Dijkstra from './pages/Dijkstra';
import AStar from './pages/AStar';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/bubble-sort" replace />} />
          <Route path="bubble-sort" element={<BubbleSort />} />
          <Route path="dijkstra" element={<Dijkstra />} />
          <Route path="astar" element={<AStar />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
