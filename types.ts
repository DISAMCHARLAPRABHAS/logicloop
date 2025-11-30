
export type View = 'dashboard' | 'problemView';

export interface TestCase {
  input: string;
  expectedOutput: string;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: 'Easy' | 'Intermediate' | 'Advanced';
  tags: string[];
  companyTags: string[];
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  solutionCode: {
    language: 'Python' | 'Java' | 'C++' | 'C';
    code: string;
  };
  testCases: TestCase[];
}

export interface LineExplanation {
  line: number;
  code: string;
  explanation: string;
}

export enum HintLevel {
  LOGIC = 1,
  SKELETON = 2,
  SOLUTION = 3
}
