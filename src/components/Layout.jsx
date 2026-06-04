import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useState } from 'react';
import { Menu } from 'lucide-react';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Mobile sidebar toggle */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 glass-panel rounded-lg text-slate-300 hover:text-white"
        >
          <Menu size={24} />
        </button>
      </div>

      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />
      
      <main className="flex-1 overflow-y-auto overflow-x-hidden relative">
        <div className="container mx-auto p-4 lg:p-8 pt-16 lg:pt-8 min-h-full">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
