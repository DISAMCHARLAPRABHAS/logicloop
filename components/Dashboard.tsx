
import React from 'react';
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
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome Back!</h1>
        <p className="mt-2 text-lg text-gray-600">Let's sharpen your logic skills today. Ready to tackle a problem?</p>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-semibold text-gray-800">Recommended Problems</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {problems.map((problem) => (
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
      </div>
    </div>
  );
};

export default Dashboard;
