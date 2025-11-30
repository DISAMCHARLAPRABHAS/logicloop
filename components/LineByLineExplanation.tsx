
import React from 'react';
import { LineExplanation } from '../types';

interface LineByLineExplanationProps {
  explanations: LineExplanation[];
}

const LineByLineExplanation: React.FC<LineByLineExplanationProps> = ({ explanations }) => {
  if (!explanations || explanations.length === 0) {
    return <p className="text-gray-500">No explanation available. The AI might be busy, or this problem doesn't have an explanation yet.</p>;
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {explanations.map((item, itemIdx) => (
          <li key={item.line}>
            <div className="relative pb-8">
              {itemIdx !== explanations.length - 1 ? (
                <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
              ) : null}
              <div className="relative flex items-start space-x-3">
                <div>
                  <div className="h-8 w-8 rounded-full bg-primary-500 flex items-center justify-center ring-4 ring-white">
                    <span className="text-white font-semibold text-sm">{item.line}</span>
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div>
                    <div className="font-mono text-sm bg-gray-100 p-2 rounded-md">
                      <code>{item.code.trim() === '' ? <>&nbsp;</> : item.code}</code>
                    </div>
                    <p className="mt-2 text-sm text-gray-600">
                      <strong className="text-primary-600">Why?</strong> {item.explanation}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LineByLineExplanation;
