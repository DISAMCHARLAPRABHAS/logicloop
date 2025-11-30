import React, { useState, useMemo } from 'react';
import { Problem } from '../types';
import Card from './Card';

interface DashboardProps {
  problems: Problem[];
  onSelectProblem: (problemId: string) => void;
}

const DifficultyBadge: React.FC<{ difficulty: Problem['difficulty'] }> = ({ difficulty }) => {
    const colorClasses = {
        'Easy': 'bg-green-100 text-green-800',
        'Intermediate': 'bg-yellow-100 text-yellow-800',
        'Advanced': 'bg-red-100 text-red-800',
    };
    return (
        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${colorClasses[difficulty]}`}>
            {difficulty}
        </span>
    );
};

const Dashboard: React.FC<DashboardProps> = ({ problems, onSelectProblem }) => {
  const [selectedCompany, setSelectedCompany] = useState('All');

  const allCompanies = useMemo(() => {
    const companies = new Set(problems.flatMap(p => p.companyTags));
    return ['All', ...Array.from(companies).sort()];
  }, [problems]);

  const filteredProblems = useMemo(() => {
    if (selectedCompany === 'All') {
      return problems;
    }
    return problems.filter(p => p.companyTags.includes(selectedCompany));
  }, [problems, selectedCompany]);


  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome Back!</h1>
        <p className="mt-2 text-lg text-gray-600">Let's sharpen your logic skills today. Ready to tackle a problem?</p>
      </div>

      <div className="space-y-4">
         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-2xl font-semibold text-gray-800">Recommended Problems</h2>
            <div className="mt-4 sm:mt-0">
                <div className="flex items-center flex-wrap gap-2">
                    <span className="text-sm font-medium text-gray-600 mr-2">Filter by:</span>
                    {allCompanies.map(company => (
                        <button
                            key={company}
                            onClick={() => setSelectedCompany(company)}
                            className={`px-3 py-1 text-sm font-semibold rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                                selectedCompany === company
                                    ? 'bg-primary text-white shadow'
                                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                            }`}
                        >
                            {company}
                        </button>
                    ))}
                </div>
            </div>
        </div>
        
        {filteredProblems.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProblems.map((problem) => (
              <Card key={problem.id} onClick={() => onSelectProblem(problem.id)}>
                <div className="flex flex-col h-full">
                  <div className="flex-grow">
                      <div className="flex justify-between items-start">
                          <h3 className="text-lg font-bold text-gray-900">{problem.title}</h3>
                          <DifficultyBadge difficulty={problem.difficulty} />
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                          {problem.tags.slice(0, 3).map(tag => (
                              <span key={tag} className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded-md">{tag}</span>
                          ))}
                      </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100">
                       <p className="text-sm text-gray-500">Asked by: {problem.companyTags.join(', ')}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
             <div className="text-center py-16 bg-white rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700">No Problems Found</h3>
                <p className="mt-1 text-sm text-gray-500">
                    No problems match the company "{selectedCompany}". Try selecting another filter.
                </p>
            </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;