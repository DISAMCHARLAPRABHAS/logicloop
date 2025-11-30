import React, { useState, useEffect, useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { java from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { githubLight } from '@uiw/codemirror-theme-github';
import { Problem, TestCase } from '../types';
import Button from './Button';
import { runCode, RunCodeResponse } from '../services/compilerService';

interface CodeEditorProps {
  problem: Problem;
}

type TestResultStatus = 'untested' | 'pass' | 'fail';

interface TestResultDisplayState {
    status: TestResultStatus;
    output?: string;
}

const getBoilerplateCode = (language: Problem['solutionCode']['language']): string => {
    switch (language) {
        case 'Python':
            return 'def solve():\n    # Write your code here\n    pass\n';
        case 'Java':
            return 'class Solution {\n    public static void main(String[] args) {\n        // Write your code here\n    }\n}\n';
        case 'C++':
            return '#include <iostream>\n\nint main() {\n    // Write your code here\n    return 0;\n}\n';
        case 'C':
             return '#include <stdio.h>\n\nint main() {\n    // Write your code here\n    return 0;\n}\n';
        default:
            return '# Write your code here\n';
    }
};


const CodeEditor: React.FC<CodeEditorProps> = ({ problem }) => {
    const [code, setCode] = useState(() => {
        const storageKey = `codemind-coach-progress-${problem.id}`;
        const boilerplate = getBoilerplateCode(problem.solutionCode.language);
        try {
            const savedCode = localStorage.getItem(storageKey);
            return savedCode !== null ? savedCode : boilerplate;
        } catch (error) {
            console.warn("Could not read from localStorage on init", error);
            return boilerplate;
        }
    });

    const [testResults, setTestResults] = useState<TestResultDisplayState[]>(
        problem.testCases.map(() => ({ status: 'untested' }))
    );
    const [apiError, setApiError] = useState<string | null>(null);
    const [isRunning, setIsRunning] = useState(false);
    const [activeTab, setActiveTab] = useState<'testCases' | 'result'>('testCases');

    const languageExtension = useMemo(() => {
        switch (problem.solutionCode.language) {
            case 'Python': return python();
            case 'Java': return java();
            case 'C++': return cpp();
            case 'C': return cpp(); // cpp extension works for C
            default: return [];
        }
    }, [problem.solutionCode.language]);

    useEffect(() => {
        // Reset state when the problem changes
        const storageKey = `codemind-coach-progress-${problem.id}`;
        const boilerplate = getBoilerplateCode(problem.solutionCode.language);
        let savedCode = null;
        try {
            savedCode = localStorage.getItem(storageKey);
        } catch (error) {
            console.warn("Could not read from localStorage on problem change", error);
        }
        setCode(savedCode !== null ? savedCode : boilerplate);
        setTestResults(problem.testCases.map(() => ({ status: 'untested' })));
        setActiveTab('testCases');
        setApiError(null);
    }, [problem.id, problem.solutionCode.language, problem.testCases]);

    useEffect(() => {
        // Save progress to localStorage
        const storageKey = `codemind-coach-progress-${problem.id}`;
        try {
            localStorage.setItem(storageKey, code);
        } catch (error) {
            console.warn("Could not write to localStorage", error);
        }
    }, [code, problem.id]);


    const handleRunCode = async () => {
        setIsRunning(true);
        setActiveTab('result');
        setApiError(null);
        setTestResults(problem.testCases.map(() => ({ status: 'untested' })));

        const response: RunCodeResponse = await runCode(problem.id, code);

        if (response.error) {
            setApiError(response.error);
        } else if (response.results) {
            setTestResults(response.results.map(res => ({
                status: res.pass ? 'pass' : 'fail',
                output: res.output,
            })));
        }
        setIsRunning(false);
    };

    const ResultIcon: React.FC<{ status: TestResultStatus }> = ({ status }) => {
        if (status === 'pass') {
            return <svg xmlns="http://www.w.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>;
        }
        if (status === 'fail') {
             return <svg xmlns="http://www.w.org/2000/svg" className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>;
        }
        return null;
    }

    return (
        <div className="bg-white rounded-lg shadow-sm h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200">
                <h2 className="text-xl font-semibold text-gray-800">Interactive Compiler</h2>
                <p className="text-xs text-gray-500 mt-1">Language: {problem.solutionCode.language}</p>
            </div>
            
            <div className="flex-grow font-mono text-sm overflow-hidden">
                <CodeMirror
                    value={code}
                    height="100%"
                    extensions={[languageExtension]}
                    theme={githubLight}
                    onChange={(value) => setCode(value)}
                    className="h-full"
                />
            </div>

            <div className="flex-shrink-0 border-t border-gray-200">
                <div className="flex border-b border-gray-200">
                    <button onClick={() => setActiveTab('testCases')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'testCases' ? 'text-primary border-b-2 border-primary' : 'text-gray-500'}`}>Test Cases</button>
                    <button onClick={() => setActiveTab('result')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'result' ? 'text-primary border-b-2 border-primary' : 'text-gray-500'}`}>Result</button>
                </div>
                <div className="p-4 h-40 overflow-y-auto">
                    {activeTab === 'testCases' && (
                        <div className="space-y-4">
                            {problem.testCases.map((tc, index) => (
                                <div key={index}>
                                    <p className="font-semibold text-xs text-gray-600">Test Case {index + 1}</p>
                                    <div className="text-xs font-mono bg-gray-100 p-2 rounded mt-1">
                                        <p><strong>Input:</strong> {tc.input}</p>
                                        <p><strong>Expected Output:</strong> {tc.expectedOutput}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {activeTab === 'result' && (
                        <div className="space-y-3">
                             {isRunning ? (
                                 <div className="flex items-center space-x-2 text-gray-500">
                                     <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500"></div>
                                     <span>Running test cases...</span>
                                 </div>
                             ) : apiError ? (
                                <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">
                                    <p className="font-bold">Execution Error:</p>
                                    <p className="font-mono text-xs mt-1 whitespace-pre-wrap">{apiError}</p>
                                </div>
                             ) : testResults[0].status === 'untested' ? (
                                <p className="text-gray-500 text-sm">Click "Run Code" to see the results.</p>
                             ) : (
                                testResults.map((result, index) => {
                                    const testCase = problem.testCases[index];
                                    return (
                                        <div key={index} className="text-sm">
                                            <div className="flex items-center space-x-2">
                                                <ResultIcon status={result.status} />
                                                <span className={`font-semibold ${result.status === 'pass' ? 'text-green-600' : 'text-red-600'}`}>
                                                    Test Case {index + 1}: {result.status.charAt(0).toUpperCase() + result.status.slice(1)}
                                                </span>
                                            </div>
                                            {result.status === 'fail' && (
                                                <div className="mt-1 ml-7 pl-2 border-l-2 border-red-200 text-xs font-mono bg-red-50 p-2 rounded">
                                                    <p><strong>Input:</strong> <code className="text-gray-700">{testCase.input}</code></p>
                                                    <p><strong>Expected:</strong> <code className="text-green-700">{testCase.expectedOutput}</code></p>
                                                    <p><strong>Got:</strong> <code className="text-red-700">{result.output}</code></p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                             )}
                        </div>
                    )}
                </div>
                <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-end items-center">
                    <Button onClick={handleRunCode} disabled={isRunning}>
                        {isRunning ? 'Running...' : 'Run Code'}
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default CodeEditor;