import { Droplets, Upload, Settings, Search, BarChart3 } from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Navigation({ currentPage, onNavigate }: NavigationProps) {
  const navItems = [
    { id: 'upload', label: 'Upload Dataset', icon: Upload },
    { id: 'simulations', label: 'Simulations', icon: BarChart3 },
    { id: 'search', label: 'Search Results', icon: Search },
  ];

  return (
   <nav className="bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
          <Droplets className="w-8 h-8 text-white" />
           <h1 className="text-xl font-bold text-white tracking-wide">
              Digital Twin Water Distribution
            </h1>
          </div>

          <div className="flex space-x-1">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => onNavigate(id)}
               className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition transition duration-200 hover:scale-105${
  currentPage === id
    ? 'bg-white text-blue-600 font-semibold'
    : 'text-white hover:bg-white/20'
     }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
