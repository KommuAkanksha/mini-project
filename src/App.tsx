import { useState } from 'react';
import Navigation from './components/Navigation';
import UploadPage from './pages/UploadPage';
import SimulationsPage from './pages/SimulationsPage';
import SearchPage from './pages/SearchPage';

function App() {
  const [currentPage, setCurrentPage] = useState<string>('upload');

  const renderPage = () => {
    switch (currentPage) {
      case 'upload':
        return <UploadPage onNavigate={setCurrentPage} />;
      case 'simulations':
        return <SimulationsPage onNavigate={setCurrentPage} />;
      case 'search':
        return <SearchPage onNavigate={setCurrentPage} />;
      default:
        return <UploadPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />
      <main>{renderPage()}</main>
    </div>
  );
}

export default App;
