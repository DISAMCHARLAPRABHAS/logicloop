import { Problem } from '../types';

const problems: Problem[] = [
  {
    id: '1',
    title: 'Reverse a Number',
    difficulty: 'Easy',
    tags: ['Loops', 'Logic Building', 'Math'],
    companyTags: ['TCS', 'Infosys', 'Cognizant'],
    description: 'Given an integer, write a function to reverse it. You should not convert the integer to a string.',
    examples: [
        {
            input: "n = 123",
            output: "321"
        },
        {
            input: "n = -123",
            output: "-321"
        }
    ],
    solutionCode: {
      language: 'Python',
      code: `def reverse_integer(n):
    is_negative = n < 0
    if is_negative:
        n = -n
    
    reversed_n = 0
    while n > 0:
        digit = n % 10
        reversed_n = reversed_n * 10 + digit
        n = n // 10
        
    return -reversed_n if is_negative else reversed_n`
    },
    testCases: [
      { input: '123', expectedOutput: '321' },
      { input: '-123', expectedOutput: '-321' },
      { input: '120', expectedOutput: '21' },
      { input: '0', expectedOutput: '0' },
    ],
  },
  {
    id: '2',
    title: 'Find Duplicate in Array',
    difficulty: 'Intermediate',
    tags: ['Arrays', 'Hashing'],
    companyTags: ['Amazon', 'Wipro', 'Accenture'],
    description: 'Given an array of integers `nums` containing `n + 1` integers where each integer is in the range `[1, n]` inclusive. There is only one repeated number in `nums`, return this repeated number.',
    examples: [
        {
            input: "nums = [1,3,4,2,2]",
            output: "2"
        },
        {
            input: "nums = [3,1,3,4,2]",
            output: "3"
        }
    ],
    solutionCode: {
      language: 'Python',
      code: `def find_duplicate(nums):
    seen = set()
    for num in nums:
        if num in seen:
            return num
        seen.add(num)`
    },
    testCases: [
      { input: '[1,3,4,2,2]', expectedOutput: '2' },
      { input: '[3,1,3,4,2]', expectedOutput: '3' },
      { input: '[2,2,2,2,2]', expectedOutput: '2' },
    ],
  },
  {
    id: '3',
    title: 'Weird or Not Weird',
    difficulty: 'Easy',
    tags: ['Conditionals', 'Logic Building'],
    companyTags: ['HackerRank', 'TCS', 'Infosys'],
    description: 'Given an integer, `n`, perform the following conditional actions:\n\n- If `n` is odd, print `Weird`.\n- If `n` is even and in the inclusive range of **2 to 5**, print `Not Weird`.\n- If `n` is even and in the inclusive range of **6 to 20**, print `Weird`.\n- If `n` is even and **greater than 20**, print `Not Weird`.',
    examples: [
        {
            input: "n = 3",
            output: "Weird",
            explanation: "3 is odd, so the result is \"Weird\"."
        },
        {
            input: "n = 24",
            output: "Not Weird",
            explanation: "24 is even and greater than 20, so the result is \"Not Weird\"."
        }
    ],
    solutionCode: {
      language: 'Python',
      code: `def solve():
    n = int(input())
    if n % 2 != 0:
        print("Weird")
    elif 2 <= n <= 5:
        print("Not Weird")
    elif 6 <= n <= 20:
        print("Weird")
    else:
        print("Not Weird")`
    },
    testCases: [
      { input: '3', expectedOutput: 'Weird' },
      { input: '4', expectedOutput: 'Not Weird' },
      { input: '18', expectedOutput: 'Weird' },
      { input: '24', expectedOutput: 'Not Weird' },
      { input: '5', expectedOutput: 'Weird' },
    ],
  },
];

export const getProblems = (): Problem[] => {
  return problems;
};

export const getProblemById = (id: string): Problem | undefined => {
  return problems.find(p => p.id === id);
};