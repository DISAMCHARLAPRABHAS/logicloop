
import React, { useState, useCallback } from 'react';
import { View, Problem } from './types';
import Dashboard from './components/Dashboard';
import ProblemView from './components/ProblemView';
import Header from './components/Header';
import { getProblemById, getProblems } from './services/problemService';

const App: React.FC = () => {
  const [view, setView] = useState<View>('dashboard');
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);

  const problems = getProblems();

  const handleSelectProblem = useCallback((problemId: string) => {
    const problem = getProblemById(problemId);
    if (problem) {
      setSelectedProblem(problem);
      setView('problemView');
    }
  }, []);

  const handleBackToDashboard = useCallback(() => {
    setView('dashboard');
    setSelectedProblem(null);
  }, []);

  const renderContent = () => {
    switch (view) {
      case 'problemView':
        return selectedProblem ? <ProblemView problem={selectedProblem} /> : <Dashboard problems={problems} onSelectProblem={handleSelectProblem} />;
      case 'dashboard':
      default:
        return <Dashboard problems={problems} onSelectProblem={handleSelectProblem} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <Header onLogoClick={handleBackToDashboard} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
