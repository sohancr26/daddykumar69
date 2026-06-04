import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Square, RotateCcw, Pause } from 'lucide-react';

const generateRandomArray = (size) => {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 100) + 10);
};

const BubbleSort = () => {
  const [arraySize, setArraySize] = useState(30);
  const [speed, setSpeed] = useState(50);
  const [array, setArray] = useState(generateRandomArray(30));
  
  const [isSorting, setIsSorting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  
  const [comparingIdx, setComparingIdx] = useState([]);
  const [sortedIdx, setSortedIdx] = useState([]);
  const [swappingIdx, setSwappingIdx] = useState([]);
  
  const [stats, setStats] = useState({ comparisons: 0, swaps: 0, startTime: null, elapsedMs: 0 });
  
  const stepsRef = useRef([]);
  const currentStepIdxRef = useRef(0);
  const timerRef = useRef(null);

  const resetArray = useCallback(() => {
    setArray(generateRandomArray(arraySize));
    setIsSorting(false);
    setIsPaused(false);
    setIsFinished(false);
    setComparingIdx([]);
    setSortedIdx([]);
    setSwappingIdx([]);
    setStats({ comparisons: 0, swaps: 0, startTime: null, elapsedMs: 0 });
    stepsRef.current = [];
    currentStepIdxRef.current = 0;
    if (timerRef.current) clearInterval(timerRef.current);
  }, [arraySize]);

  useEffect(() => {
    resetArray();
  }, [arraySize, resetArray]);

  const generateSteps = () => {
    const arr = [...array];
    const steps = [];
    let comparisons = 0;
    let swaps = 0;
    
    const n = arr.length;
    for (let i = 0; i < n; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        comparisons++;
        steps.push({ type: 'compare', indices: [j, j + 1], array: [...arr], stats: { comparisons, swaps } });
        
        if (arr[j] > arr[j + 1]) {
          // Swap
          swaps++;
          let temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          swapped = true;
          steps.push({ type: 'swap', indices: [j, j + 1], array: [...arr], stats: { comparisons, swaps } });
        }
      }
      steps.push({ type: 'sorted', index: n - i - 1, array: [...arr], stats: { comparisons, swaps } });
      if (!swapped) {
        // All remaining are sorted
        for (let k = 0; k < n - i - 1; k++) {
          steps.push({ type: 'sorted', index: k, array: [...arr], stats: { comparisons, swaps } });
        }
        break;
      }
    }
    steps.push({ type: 'finish', array: [...arr], stats: { comparisons, swaps } });
    return steps;
  };

  const processStep = () => {
    if (currentStepIdxRef.current >= stepsRef.current.length) {
      clearInterval(timerRef.current);
      setIsSorting(false);
      setIsFinished(true);
      setComparingIdx([]);
      setSwappingIdx([]);
      
      // Calculate final time
      setStats(prev => ({ 
        ...prev, 
        elapsedMs: Date.now() - prev.startTime 
      }));
      return;
    }

    const step = stepsRef.current[currentStepIdxRef.current];
    setArray(step.array);
    setStats(prev => ({ 
      ...prev, 
      comparisons: step.stats.comparisons, 
      swaps: step.stats.swaps,
      elapsedMs: Date.now() - prev.startTime
    }));

    if (step.type === 'compare') {
      setComparingIdx(step.indices);
      setSwappingIdx([]);
    } else if (step.type === 'swap') {
      setComparingIdx([]);
      setSwappingIdx(step.indices);
    } else if (step.type === 'sorted') {
      setComparingIdx([]);
      setSwappingIdx([]);
      setSortedIdx(prev => [...new Set([...prev, step.index])]);
    } else if (step.type === 'finish') {
      setComparingIdx([]);
      setSwappingIdx([]);
      setSortedIdx(array.map((_, i) => i));
    }
    
    currentStepIdxRef.current += 1;
  };

  const handleStart = () => {
    if (!isSorting && !isPaused && !isFinished) {
      stepsRef.current = generateSteps();
      currentStepIdxRef.current = 0;
      setStats(prev => ({ ...prev, startTime: Date.now() }));
    } else if (isPaused) {
      // Resuming, adjust start time so elapsed isn't jumpy
      setStats(prev => ({ ...prev, startTime: Date.now() - prev.elapsedMs }));
    }
    
    setIsSorting(true);
    setIsPaused(false);
    setIsFinished(false);
    
    // Calculate interval based on speed (1-100)
    // Speed 100 -> interval 5ms, Speed 1 -> interval 500ms
    const intervalTime = Math.max(5, 500 - (speed * 4.95));
    
    timerRef.current = setInterval(processStep, intervalTime);
  };

  const handlePause = () => {
    setIsSorting(false);
    setIsPaused(true);
    clearInterval(timerRef.current);
  };
  
  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Update interval if speed changes while sorting
  useEffect(() => {
    if (isSorting) {
      clearInterval(timerRef.current);
      const intervalTime = Math.max(5, 500 - (speed * 4.95));
      timerRef.current = setInterval(processStep, intervalTime);
    }
  }, [speed, isSorting]);

  const maxVal = Math.max(...array, 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Bubble Sort Visualizer</h1>
        <p className="text-slate-400">Step-by-step visualization of the bubble sort algorithm.</p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 glass-panel p-6 min-h-[500px] flex flex-col">
          <div className="mb-4">
            <h3 className="text-white text-lg font-semibold">Array View</h3>
            <p className="text-slate-400 text-sm">
              Each block represents a number in the array. Watch them swap places until the array is fully sorted!
            </p>
          </div>
          <div className="flex-1 flex flex-wrap content-start items-start justify-center gap-2 sm:gap-3 w-full h-full overflow-y-auto">
            {array.map((val, idx) => {
              const valRatio = val / maxVal;
              // Heatmap color: lighter blue for smaller numbers, darker blue for larger numbers
              let bgStyle = { backgroundColor: `hsl(215, 100%, ${90 - valRatio * 50}%)` };
              let borderClass = 'border-slate-400/30';
              let textClass = 'text-slate-900';
              
              if (swappingIdx.includes(idx)) {
                bgStyle = { backgroundColor: '#ef4444' }; // Red for swapping
                borderClass = 'border-red-300 shadow-[0_0_20px_rgba(239,68,68,0.8)] scale-125 z-10';
                textClass = 'text-white font-bold';
              }
              else if (comparingIdx.includes(idx)) {
                bgStyle = { backgroundColor: '#facc15' }; // Yellow for comparing
                borderClass = 'border-yellow-200 shadow-[0_0_20px_rgba(253,224,71,0.8)] scale-110 z-10';
                textClass = 'text-slate-900 font-bold';
              }
              else if (sortedIdx.includes(idx)) {
                bgStyle = { backgroundColor: '#10b981' }; // Emerald for sorted
                borderClass = 'border-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.5)]';
                textClass = 'text-white';
              }
              
              return (
                <div
                  key={idx}
                  className={`flex items-center justify-center rounded-xl border-2 ${borderClass} ${textClass} transition-all duration-200 ease-out`}
                  style={{ 
                    ...bgStyle,
                    width: 'clamp(28px, 5vw, 56px)',
                    height: 'clamp(28px, 5vw, 56px)',
                    fontSize: 'clamp(12px, 1.5vw, 18px)',
                    fontWeight: '600'
                  }}
                  title={`Value: ${val}`}
                >
                  {val}
                </div>
              );
            })}
          </div>
        </div>
        
        {/* Controls Sidebar */}
        <div className="space-y-6">
          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Controls</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="flex justify-between text-xs font-medium text-slate-400 mb-1">
                  <span>Array Size</span>
                  <span>{arraySize}</span>
                </label>
                <input 
                  type="range" 
                  min="10" max="100" 
                  value={arraySize}
                  onChange={(e) => setArraySize(parseInt(e.target.value))}
                  disabled={isSorting || isPaused}
                  className="w-full accent-blue-500"
                />
              </div>
              
              <div>
                <label className="flex justify-between text-xs font-medium text-slate-400 mb-1">
                  <span>Speed</span>
                  <span>{speed}%</span>
                </label>
                <input 
                  type="range" 
                  min="1" max="100" 
                  value={speed}
                  onChange={(e) => setSpeed(parseInt(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {!isSorting ? (
                <button 
                  onClick={handleStart}
                  className="primary-button flex items-center justify-center gap-2"
                  disabled={isFinished}
                >
                  <Play size={16} /> {isPaused ? 'Resume' : 'Start'}
                </button>
              ) : (
                <button 
                  onClick={handlePause}
                  className="glass-button flex items-center justify-center gap-2 text-yellow-400 hover:text-yellow-300 border-yellow-500/30"
                >
                  <Pause size={16} /> Pause
                </button>
              )}
              
              <button 
                onClick={resetArray}
                className="glass-button flex items-center justify-center gap-2"
              >
                <RotateCcw size={16} /> Reset
              </button>
            </div>
          </div>
          
          <div className="glass-panel p-6">
            <h2 className="text-xl font-semibold text-white mb-4">Statistics</h2>
             <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Comparisons</p>
                <p className="text-2xl font-mono text-white">{stats.comparisons}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Swaps</p>
                <p className="text-2xl font-mono text-white">{stats.swaps}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider">Time (ms)</p>
                <p className="text-2xl font-mono text-white">{stats.elapsedMs}</p>
              </div>
            </div>
          </div>
          
          <div className="glass-panel p-6">
            <h2 className="text-sm font-semibold text-white mb-2">Complexity</h2>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Best Case</span>
                <span className="text-green-400 font-mono">O(n)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Average Case</span>
                <span className="text-yellow-400 font-mono">O(n²)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Worst Case</span>
                <span className="text-red-400 font-mono">O(n²)</span>
              </div>
              <div className="flex justify-between mt-2 pt-2 border-t border-slate-700/50">
                <span className="text-slate-400">Space (Worst)</span>
                <span className="text-blue-400 font-mono">O(1)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BubbleSort;
