import React, { useState, useEffect, useCallback } from 'react';

interface VisualLogicBuilderProps {
  problemId: string;
}

const Tooltip: React.FC<{ content: string; x: number; y: number; visible: boolean }> = ({ content, x, y, visible }) => {
    if (!visible) return null;
    
    const style = {
        left: `${x + 15}px`,
        top: `${y + 15}px`,
    };

    return (
        <div
            className="fixed z-30 px-3 py-2 text-sm font-medium text-white bg-gray-900 rounded-lg shadow-sm"
            style={style}
        >
            {content}
        </div>
    );
};


const Arrow: React.FC<{ vertical?: boolean }> = ({ vertical }) => (
  <div className={`flex ${vertical ? 'flex-col' : ''} items-center justify-center mx-2`}>
    <div className={`h-0.5 w-4 ${vertical ? 'h-4 w-0.5' : ''} bg-gray-400`}></div>
    <div className={`
      w-0 h-0 
      border-t-[6px] border-t-transparent
      border-b-[6px] border-b-transparent
      border-l-[8px] border-l-gray-400
      ${vertical ? 'transform rotate-90 -translate-y-1' : ''}
    `}></div>
  </div>
);

const LogicBlock: React.FC<{ 
    children: React.ReactNode; 
    shape?: 'rect' | 'diamond';
    explanation: string;
    isActive?: boolean;
    onMouseEnter: (e: React.MouseEvent<HTMLDivElement>, explanation: string) => void;
    onMouseLeave: () => void;
}> = ({ children, shape = 'rect', explanation, isActive = false, onMouseEnter, onMouseLeave }) => {
  const shapeClasses = shape === 'rect' ? 'rounded-md w-48' : 'transform rotate-45 w-32 h-32 flex items-center justify-center';
  const textContainerClasses = shape === 'diamond' ? 'transform -rotate-45' : '';
  const activeClasses = isActive ? 'ring-2 ring-primary-500 ring-offset-2 bg-primary-100' : 'bg-primary-50';

  return (
    <div 
        className={`border-2 border-primary-200 text-primary-800 p-3 text-center text-sm font-medium cursor-help transition-all duration-300 ${shapeClasses} ${activeClasses}`}
        onMouseEnter={(e) => onMouseEnter(e, explanation)}
        onMouseLeave={onMouseLeave}
    >
      <div className={textContainerClasses}>
        {children}
      </div>
    </div>
  );
};


// --- Enhanced Animated Logic for Reverse a Number ---
const animationSteps = [
    { activeBlock: 'start', vars: { n: 123, reversed_n: '?', is_negative: '?' }, message: 'Start with input n=123.' },
    { activeBlock: 'init_vars', vars: { n: 123, reversed_n: 0, is_negative: false }, message: "Initialize variables. 'is_negative' is false." },
    { activeBlock: 'while_check', vars: { n: 123, reversed_n: 0, is_negative: false }, message: "Loop condition: Is 123 > 0? Yes." },
    { activeBlock: 'loop_body', vars: { n: 12, reversed_n: 3, is_negative: false }, message: "digit=3, reversed_n=3, n=12" },
    { activeBlock: 'while_check', vars: { n: 12, reversed_n: 3, is_negative: false }, message: "Loop condition: Is 12 > 0? Yes." },
    { activeBlock: 'loop_body', vars: { n: 1, reversed_n: 32, is_negative: false }, message: "digit=2, reversed_n=32, n=1" },
    { activeBlock: 'while_check', vars: { n: 1, reversed_n: 32, is_negative: false }, message: "Loop condition: Is 1 > 0? Yes." },
    { activeBlock: 'loop_body', vars: { n: 0, reversed_n: 321, is_negative: false }, message: "digit=1, reversed_n=321, n=0" },
    { activeBlock: 'while_check_fail', vars: { n: 0, reversed_n: 321, is_negative: false }, message: "Loop condition: Is 0 > 0? No. Exit loop." },
    { activeBlock: 'is_negative_check', vars: { n: 0, reversed_n: 321, is_negative: false }, message: "Was original number negative? No." },
    { activeBlock: 'return_positive', vars: { n: 0, reversed_n: 321, is_negative: false }, message: "Return positive result: 321." },
    { activeBlock: 'end', vars: { n: 0, reversed_n: 321, is_negative: false }, message: "Finished." },
];


const AnimatedReverseNumberLogic: React.FC<{
    handleShowTooltip: (e: React.MouseEvent<HTMLDivElement>, explanation: string) => void;
    handleHideTooltip: () => void;
}> = ({ handleShowTooltip, handleHideTooltip }) => {
    const [step, setStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    
    const currentStepData = animationSteps[step];

    const handleNext = useCallback(() => {
        setStep(s => Math.min(s + 1, animationSteps.length - 1));
    }, []);

    const handleReset = () => {
        setStep(0);
        setIsPlaying(false);
    };
    
    useEffect(() => {
        if (isPlaying) {
            if (step < animationSteps.length - 1) {
                const timer = setTimeout(() => {
                    handleNext();
                }, 1500);
                return () => clearTimeout(timer);
            } else {
                setIsPlaying(false);
            }
        }
    }, [isPlaying, step, handleNext]);

    return (
        <div className="flex flex-col md:flex-row gap-8 items-start justify-center">
             {/* Flowchart */}
            <div className="flex flex-col items-center space-y-1 text-xs font-mono">
                <LogicBlock isActive={currentStepData.activeBlock === 'start'} explanation="The entry point of our logic." onMouseEnter={handleShowTooltip} onMouseLeave={handleHideTooltip}>Start</LogicBlock>
                <Arrow vertical />
                <LogicBlock isActive={currentStepData.activeBlock === 'init_vars'} explanation="Initialize variables to track sign and store the final reversed number." onMouseEnter={handleShowTooltip} onMouseLeave={handleHideTooltip}>
                    <div>is_negative = n &lt; 0</div>
                    <div>reversed_n = 0</div>
                </LogicBlock>
                <Arrow vertical />
                <LogicBlock shape="diamond" isActive={currentStepData.activeBlock === 'while_check' || currentStepData.activeBlock === 'while_check_fail'} explanation="Use a 'while' loop to process each digit of the number until none are left." onMouseEnter={handleShowTooltip} onMouseLeave={handleHideTooltip}>
                    while<br />n &gt; 0
                </LogicBlock>
                
                {/* Branching Logic for Loop */}
                <div className="flex items-start relative w-64 h-48">
                    {/* YES Path */}
                    <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
                        <div className="flex items-center">
                            <Arrow vertical />
                            <span className="text-xs font-semibold text-gray-600 ml-1">Yes</span>
                        </div>
                        <LogicBlock isActive={currentStepData.activeBlock === 'loop_body'} explanation="Isolate the last digit, add it to our result, and remove it from the original number." onMouseEnter={handleShowTooltip} onMouseLeave={handleHideTooltip}>
                            <div>digit = n % 10</div>
                            <div>reversed_n = reversed_n * 10 + digit</div>
                            <div>n = n // 10</div>
                        </LogicBlock>
                    </div>
                    {/* NO Path */}
                     <div className="absolute top-8 left-full -translate-x-8 flex items-center">
                        <span className="text-xs font-semibold text-gray-600 mr-1">No</span>
                        <Arrow />
                     </div>
                </div>

                <LogicBlock shape="diamond" isActive={currentStepData.activeBlock === 'is_negative_check'} explanation="Check if the original number was negative to apply the correct sign at the end." onMouseEnter={handleShowTooltip} onMouseLeave={handleHideTooltip}>
                    is_negative?
                </LogicBlock>

                 {/* Branching Logic for Return */}
                 <div className="flex items-start relative w-80 h-32 justify-center">
                     {/* YES Path */}
                     <div className="absolute right-full translate-x-14 top-0 flex flex-col items-center">
                        <div className="flex items-center mb-1">
                            <span className="text-xs font-semibold text-gray-600 mr-1">Yes</span>
                            <div className="w-8 h-0.5 bg-gray-400"></div>
                        </div>
                        <LogicBlock isActive={currentStepData.activeBlock === 'return_negative'} explanation="Return the result with a negative sign." onMouseEnter={handleShowTooltip} onMouseLeave={handleHideTooltip}>
                            Return -reversed_n
                        </LogicBlock>
                     </div>
                    {/* NO Path */}
                     <div className="absolute left-full -translate-x-14 top-0 flex flex-col items-center">
                        <div className="flex items-center mb-1">
                            <div className="w-8 h-0.5 bg-gray-400"></div>
                            <span className="text-xs font-semibold text-gray-600 ml-1">No</span>
                        </div>
                        <LogicBlock isActive={currentStepData.activeBlock === 'return_positive'} explanation="Return the positive result." onMouseEnter={handleShowTooltip} onMouseLeave={handleHideTooltip}>
                            Return reversed_n
                        </LogicBlock>
                     </div>
                 </div>
                 <div className="h-4"></div>
                 <LogicBlock isActive={currentStepData.activeBlock === 'end'} explanation="The logic is complete." onMouseEnter={handleShowTooltip} onMouseLeave={handleHideTooltip}>End</LogicBlock>
            </div>

             {/* Controls & Variables */}
            <div className="w-full md:w-64 flex-shrink-0">
                <div className="p-4 bg-white border rounded-lg">
                    <h3 className="font-bold text-md mb-2">Animation Controls</h3>
                     <p className="text-xs text-gray-500 mb-4 h-8 font-mono">{currentStepData.message || 'Click Play to start'}</p>
                    <div className="flex space-x-2">
                        <button onClick={() => setIsPlaying(!isPlaying)} className="w-full px-3 py-2 text-sm font-semibold text-white bg-primary rounded-md hover:bg-primary-600 transition">
                           {isPlaying ? 'Pause' : 'Play'}
                        </button>
                        <button onClick={handleNext} disabled={step === animationSteps.length - 1} className="w-full px-3 py-2 text-sm font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 disabled:opacity-50 transition">
                            Next
                        </button>
                        <button onClick={handleReset} className="px-3 py-2 text-sm font-semibold text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition">
                            Reset
                        </button>
                    </div>
                </div>

                <div className="p-4 bg-white border rounded-lg mt-4">
                    <h3 className="font-bold text-md mb-3">Variable State</h3>
                    <div className="space-y-2 text-sm font-mono">
                        <div className="flex justify-between"><span>is_negative:</span> <span className="font-bold bg-yellow-100 px-2 rounded">{String(currentStepData.vars.is_negative)}</span></div>
                        <div className="flex justify-between"><span>n:</span> <span className="font-bold bg-green-100 px-2 rounded">{currentStepData.vars.n}</span></div>
                        <div className="flex justify-between"><span>reversed_n:</span> <span className="font-bold bg-purple-100 px-2 rounded">{currentStepData.vars.reversed_n}</span></div>
                    </div>
                </div>
            </div>
        </div>
    );
};


const DefaultLogic: React.FC = () => (
    <p className="text-gray-500 text-center">Visual logic for this problem is coming soon!</p>
);

const VisualLogicBuilder: React.FC<VisualLogicBuilderProps> = ({ problemId }) => {
    const [tooltip, setTooltip] = useState({ visible: false, content: '', x: 0, y: 0 });

    const handleShowTooltip = (e: React.MouseEvent<HTMLDivElement>, content: string) => {
        setTooltip({ visible: true, content, x: e.clientX, y: e.clientY });
    };

    const handleHideTooltip = () => {
        setTooltip(prev => ({ ...prev, visible: false }));
    };


  const renderLogic = () => {
    switch (problemId) {
      case '1':
        return <AnimatedReverseNumberLogic handleShowTooltip={handleShowTooltip} handleHideTooltip={handleHideTooltip} />;
      default:
        return <DefaultLogic />;
    }
  };

  return (
    <>
        <Tooltip {...tooltip} />
        <div className="p-4 bg-gray-50 rounded-lg min-h-[400px] flex items-center justify-center overflow-x-auto">{renderLogic()}</div>
    </>
  );
};

export default VisualLogicBuilder;