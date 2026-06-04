import { NavLink } from 'react-router-dom';
import { BarChart2, Activity, Map, Grid3X3, X } from 'lucide-react';

const navItems = [
  { path: '/bubble-sort', name: 'Bubble Sort', icon: BarChart2 },
  { path: '/dijkstra', name: "Dijkstra's", icon: Activity },
  { path: '/astar', name: 'A* Pathfinding', icon: Map },
];

const Sidebar = ({ isOpen, setIsOpen }) => {
  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 glass-panel rounded-none lg:rounded-r-3xl
        transform transition-transform duration-300 ease-in-out
        flex flex-col
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">
              DAA <span className="accent-gradient">Simulator</span>
            </h1>
            <p className="text-xs text-slate-400 mt-1">Algorithm Visualizer</p>
          </div>
          <button 
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setIsOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={({ isActive }) => `
                flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                ${isActive 
                  ? 'bg-blue-600/20 text-blue-400 shadow-[inset_0_0_12px_rgba(59,130,246,0.2)]' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }
              `}
            >
              <item.icon size={20} />
              <span className="font-medium">{item.name}</span>
            </NavLink>
          ))}
        </nav>
        
        <div className="p-6">
          <div className="glass-panel p-4 text-center">
            <p className="text-xs text-slate-400">
              Interactive algorithms for DAA mini-project demonstration.
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
