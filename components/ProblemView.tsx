
import React, { useState, useEffect, useCallback } from 'react';
import { Problem, LineExplanation, HintLevel } from '../types';
import { generateLineByLineExplanation, getHint } from '../services/geminiService';
import LineByLineExplanation from './LineByLineExplanation';
import CodeEditor from './CodeEditor';
import VisualLogicBuilder from './VisualLogicBuilder';
import Button from './Button';

interface ProblemViewProps {
  problem: Problem;
}

const LoadingSpinner: React.FC = () => (
    <div className="flex justify-center items-center p-4">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
    </div>
);

const ProblemView: React.FC<ProblemViewProps> = ({ problem }) => {
  const [explanations, setExplanations] = useState<LineExplanation[]>([]);
  const [isLoadingExplanation, setIsLoadingExplanation] = useState(true);
  const [hint, setHint] = useState<string>('');
  const [isLoadingHint, setIsLoadingHint] = useState(false);

  const fetchExplanations = useCallback(async () => {
    setIsLoadingExplanation(true);
    const result = await generateLineByLineExplanation(problem.solutionCode.code);
    setExplanations(result);
    setIsLoadingExplanation(false);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem.solutionCode.code]);

  useEffect(() => {
    fetchExplanations();
  }, [fetchExplanations]);

  const handleGetHint = async (level: HintLevel) => {
    setIsLoadingHint(true);
    setHint('');
    const hintText = await getHint(problem.description, level);
    setHint(hintText);
    setIsLoadingHint(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column: Problem Description & Explanations */}
      <div className="space-y-6">
        {/* Problem Statement */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <span className={`inline-block px-3 py-1 text-sm font-semibold rounded-full mb-2 ${
              problem.difficulty === 'Easy' ? 'bg-green-100 text-green-800' :
              problem.difficulty === 'Intermediate' ? 'bg-yellow-100 text-yellow-800' :
              'bg-red-100 text-red-800'
          }`}>
            {problem.difficulty}
          </span>
          <h1 className="text-3xl font-bold text-gray-900">{problem.title}</h1>
          <p className="mt-4 text-gray-600">{problem.description}</p>
          <div className="mt-4 space-y-2">
            {problem.examples.map((ex, index) => (
                <div key={index} className="bg-gray-50 p-3 rounded-md font-mono text-sm">
                    <p><strong className="font-semibold">Input:</strong> {ex.input}</p>
                    <p><strong className="font-semibold">Output:</strong> {ex.output}</p>
                    {ex.explanation && <p className="text-gray-500 italic"><strong>Explanation:</strong> {ex.explanation}</p>}
                </div>
            ))}
          </div>
        </div>

        {/* Visual Logic */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">Visual Logic Builder</h2>
          <VisualLogicBuilder problemId={problem.id} />
        </div>
        
        {/* Line-by-Line Explanation */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Line-by-Line AI Teaching</h2>
            {isLoadingExplanation ? <LoadingSpinner /> : <LineByLineExplanation explanations={explanations} />}
        </div>
        
        {/* Hints */}
        <div className="bg-white p-6 rounded-lg shadow-sm">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">Need a Hint?</h2>
            <div className="flex space-x-2">
                <Button variant="secondary" onClick={() => handleGetHint(HintLevel.LOGIC)} disabled={isLoadingHint}>Logic</Button>
                <Button variant="secondary" onClick={() => handleGetHint(HintLevel.SKELETON)} disabled={isLoadingHint}>Skeleton</Button>
                <Button variant="secondary" onClick={() => handleGetHint(HintLevel.SOLUTION)} disabled={isLoadingHint}>Solution</Button>
            </div>
            {isLoadingHint && <LoadingSpinner />}
            {hint && <div className="mt-4 p-4 bg-primary-50 rounded-md text-sm text-gray-700 whitespace-pre-wrap font-mono">{hint}</div>}
        </div>
      </div>

      {/* Right Column: Code Editor */}
      <div className="sticky top-24 self-start">
        <CodeEditor problem={problem} />
      </div>
    </div>
  );
};

export default ProblemView;
