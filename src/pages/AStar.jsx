import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw, Shuffle } from 'lucide-react';

const NUM_ROWS = 20;
const NUM_COLS = 40;
const INITIAL_START = { row: 10, col: 5 };
const INITIAL_END = { row: 10, col: 34 };

const createNode = (col, row) => {
  return {
    col,
    row,
    isStart: row === INITIAL_START.row && col === INITIAL_START.col,
    isEnd: row === INITIAL_END.row && col === INITIAL_END.col,
    distance: Infinity, // g-score
    totalDistance: Infinity, // f-score
    isVisited: false,
    isWall: false,
    isPath: false,
    previousNode: null,
  };
};

const getInitialGrid = () => {
  const grid = [];
  for (let row = 0; row < NUM_ROWS; row++) {
    const currentRow = [];
    for (let col = 0; col < NUM_COLS; col++) {
      currentRow.push(createNode(col, row));
    }
    grid.push(currentRow);
  }
  return grid;
};

const AStar = () => {
  const [grid, setGrid] = useState(getInitialGrid());
  const [mouseIsPressed, setMouseIsPressed] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [stats, setStats] = useState({ nodesVisited: 0, pathLength: 0, timeMs: 0 });
  const [speed, setSpeed] = useState(50);
  
  const simulationTimerRef = useRef(null);
  
  const resetGrid = () => {
    setGrid(getInitialGrid());
    setIsSimulating(false);
    setIsFinished(false);
    setStats({ nodesVisited: 0, pathLength: 0, timeMs: 0 });
    if (simulationTimerRef.current) clearTimeout(simulationTimerRef.current);
  };

  const generateRandomMaze = () => {
    if (isSimulating) return;
    const newGrid = getInitialGrid();
    for (let r = 0; r < NUM_ROWS; r++) {
      for (let c = 0; c < NUM_COLS; c++) {
        if (!newGrid[r][c].isStart && !newGrid[r][c].isEnd && Math.random() < 0.25) {
          newGrid[r][c].isWall = true;
        }
      }
    }
    setGrid(newGrid);
    setIsFinished(false);
    setStats({ nodesVisited: 0, pathLength: 0, timeMs: 0 });
  };

  const handleMouseDown = (row, col) => {
    if (isSimulating || isFinished) return;
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
    setMouseIsPressed(true);
  };

  const handleMouseEnter = (row, col) => {
    if (!mouseIsPressed || isSimulating || isFinished) return;
    const newGrid = getNewGridWithWallToggled(grid, row, col);
    setGrid(newGrid);
  };

  const handleMouseUp = () => {
    setMouseIsPressed(false);
  };

  const getNewGridWithWallToggled = (grid, row, col) => {
    const newGrid = grid.slice();
    const node = newGrid[row][col];
    if (node.isStart || node.isEnd) return newGrid;
    const newNode = {
      ...node,
      isWall: !node.isWall,
    };
    newGrid[row][col] = newNode;
    return newGrid;
  };

  // A* Algorithm Logic
  const manhattanDistance = (nodeA, nodeB) => {
    return Math.abs(nodeA.row - nodeB.row) + Math.abs(nodeA.col - nodeB.col);
  };

  const getUnvisitedNeighbors = (node, grid) => {
    const neighbors = [];
    const { col, row } = node;
    if (row > 0) neighbors.push(grid[row - 1][col]);
    if (row < grid.length - 1) neighbors.push(grid[row + 1][col]);
    if (col > 0) neighbors.push(grid[row][col - 1]);
    if (col < grid[0].length - 1) neighbors.push(grid[row][col + 1]);
    return neighbors.filter(neighbor => !neighbor.isVisited);
  };

  const aStar = (grid, startNode, endNode) => {
    const visitedNodesInOrder = [];
    startNode.distance = 0; // g-score
    startNode.totalDistance = manhattanDistance(startNode, endNode); // f-score
    
    let unvisitedNodes = [];
    for (const row of grid) {
      for (const node of row) {
        unvisitedNodes.push(node);
      }
    }
    
    while (!!unvisitedNodes.length) {
      unvisitedNodes.sort((nodeA, nodeB) => nodeA.totalDistance - nodeB.totalDistance);
      const closestNode = unvisitedNodes.shift();
      
      if (closestNode.isWall) continue;
      if (closestNode.distance === Infinity) return visitedNodesInOrder; // trapped
      
      closestNode.isVisited = true;
      visitedNodesInOrder.push(closestNode);
      if (closestNode === endNode) return visitedNodesInOrder;
      
      const unvisitedNeighbors = getUnvisitedNeighbors(closestNode, grid);
      for (const neighbor of unvisitedNeighbors) {
        const tentativeGScore = closestNode.distance + 1;
        if (tentativeGScore < neighbor.distance) {
            neighbor.previousNode = closestNode;
            neighbor.distance = tentativeGScore;
            neighbor.totalDistance = tentativeGScore + manhattanDistance(neighbor, endNode);
        }
      }
    }
    return visitedNodesInOrder;
  };

  const getNodesInShortestPathOrder = (finishNode) => {
    const nodesInShortestPathOrder = [];
    let currentNode = finishNode;
    while (currentNode !== null) {
      nodesInShortestPathOrder.unshift(currentNode);
      currentNode = currentNode.previousNode;
    }
    return nodesInShortestPathOrder;
  };

  const simulateAStar = () => {
    if (isSimulating || isFinished) return;
    setIsSimulating(true);
    const startTime = Date.now();
    
    const gridCopy = grid.map(row => row.map(node => ({...node})));
    const startNode = gridCopy[INITIAL_START.row][INITIAL_START.col];
    const finishNode = gridCopy[INITIAL_END.row][INITIAL_END.col];
    
    const visitedNodesInOrder = aStar(gridCopy, startNode, finishNode);
    const nodesInShortestPathOrder = getNodesInShortestPathOrder(finishNode);
    
    const baseDelay = Math.max(2, 50 - speed / 2);

    const animateShortestPath = (pathNodes) => {
      for (let i = 0; i < pathNodes.length; i++) {
        setTimeout(() => {
          setGrid(prevGrid => {
            const newGrid = [...prevGrid];
            const node = pathNodes[i];
            newGrid[node.row][node.col] = { ...newGrid[node.row][node.col], isPath: true };
            return newGrid;
          });
          if (i === pathNodes.length - 1) {
            setIsSimulating(false);
            setIsFinished(true);
            setStats(prev => ({ 
                ...prev, 
                pathLength: pathNodes.length > 1 ? pathNodes.length - 1 : 0,
                timeMs: Date.now() - startTime
            }));
          }
        }, baseDelay * i);
      }
    };

    for (let i = 0; i <= visitedNodesInOrder.length; i++) {
      if (i === visitedNodesInOrder.length) {
        setTimeout(() => {
          animateShortestPath(nodesInShortestPathOrder);
        }, baseDelay * i);
        return;
      }
      setTimeout(() => {
        setGrid(prevGrid => {
          const newGrid = [...prevGrid];
          const node = visitedNodesInOrder[i];
          if (!node.isStart && !node.isEnd) {
              newGrid[node.row][node.col] = { ...newGrid[node.row][node.col], isVisited: true };
          }
          return newGrid;
        });
        setStats(prev => ({ ...prev, nodesVisited: i + 1 }));
      }, baseDelay * i);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <header className="mb-4">
        <h1 className="text-3xl font-bold text-white mb-2">A* Pathfinding</h1>
        <p className="text-slate-400">Finds shortest path efficiently using Manhattan distance heuristic.</p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Main Grid Area */}
        <div className="lg:col-span-3 glass-panel p-6 flex flex-col items-center justify-center overflow-x-auto">
          <div 
            className="flex flex-col gap-[1px] bg-slate-700/50 p-1 border border-slate-600/50 rounded-lg shadow-inner"
            onMouseLeave={handleMouseUp}
          >
            {grid.map((row, rowIdx) => {
              return (
                <div key={rowIdx} className="flex gap-[1px]">
                  {row.map((node, nodeIdx) => {
                    const { row, col, isStart, isEnd, isWall, isVisited, isPath } = node;
                    
                    let bgClass = "bg-slate-800";
                    if (isStart) bgClass = "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)] z-10";
                    else if (isEnd) bgClass = "bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)] z-10";
                    else if (isWall) bgClass = "bg-slate-400 transition-colors duration-200";
                    else if (isPath) bgClass = "bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.5)] transition-all duration-300";
                    else if (isVisited) bgClass = "bg-indigo-500/60 transition-colors duration-500";

                    return (
                      <div
                        key={`${row}-${col}`}
                        onMouseDown={() => handleMouseDown(row, col)}
                        onMouseEnter={() => handleMouseEnter(row, col)}
                        onMouseUp={handleMouseUp}
                        className={`w-5 h-5 sm:w-6 sm:h-6 cursor-pointer ${bgClass}`}
                      ></div>
                    );
                  })}
                </div>
              );
            })}
          </div>
          
          <div className="flex gap-4 mt-6 text-xs text-slate-400">
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-green-500"></div> Start</div>
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-500"></div> End</div>
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-slate-400"></div> Wall</div>
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-indigo-500/60"></div> Visited</div>
             <div className="flex items-center gap-2"><div className="w-3 h-3 bg-purple-400"></div> Path</div>
          </div>
        </div>

        {/* Controls */}
        <div className="space-y-6">
          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Controls</h2>
            
            <div className="space-y-4 mb-6">
                <div>
                    <label className="flex justify-between text-xs font-medium text-slate-400 mb-1">
                    <span>Animation Speed</span>
                    <span>{speed}</span>
                    </label>
                    <input 
                    type="range" 
                    min="1" max="100" 
                    value={speed}
                    onChange={(e) => setSpeed(parseInt(e.target.value))}
                    disabled={isSimulating}
                    className="w-full accent-blue-500"
                    />
                </div>
            </div>

            <div className="flex flex-col gap-3">
              <button 
                onClick={simulateAStar}
                disabled={isSimulating || isFinished}
                className={`primary-button flex items-center justify-center gap-2 ${(isSimulating || isFinished) ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Play size={16} /> Start Simulation
              </button>
              
              <button 
                onClick={generateRandomMaze}
                disabled={isSimulating}
                className="glass-button flex items-center justify-center gap-2"
              >
                <Shuffle size={16} /> Random Maze
              </button>
              
              <button 
                onClick={resetGrid}
                className="glass-button flex items-center justify-center gap-2"
              >
                <RotateCcw size={16} /> Clear & Reset
              </button>
            </div>
          </div>
          
          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Statistics</h2>
             <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Nodes Visited</p>
                <p className="text-2xl font-mono text-white">{stats.nodesVisited}</p>
                <p className="text-[10px] text-slate-500 mt-1">Usually less than Dijkstra</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Path Length</p>
                <p className="text-2xl font-mono text-white">{stats.pathLength}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Time (ms)</p>
                <p className="text-2xl font-mono text-white">{stats.timeMs}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AStar;
