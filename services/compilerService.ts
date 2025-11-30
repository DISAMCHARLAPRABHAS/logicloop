import { getProblemById } from './problemService';

export interface TestCaseResult {
    pass: boolean;
    output: string;
}

export interface RunCodeResponse {
    results?: TestCaseResult[];
    error?: string;
}

const JUDGE0_API_URL = 'https://judge0-ce.p.rapidapi.com';
const JUDGE0_API_HOST = 'judge0-ce.p.rapidapi.com';
const JUDGE0_API_KEY = '32918c8e15msh9b671fd54c19142p118b73jsn9e4132a23135';

// Maps our app's language names to Judge0's language IDs
const languageIdMap: { [key: string]: number } = {
    'Python': 92, // Python 3.11.2
    'Java': 91,   // JDK 17.0.2
    'C++': 54,    // GCC 9.2.0
    'C': 50,      // GCC 9.2.0
};

/**
 * Decodes a base64 string, returning the original string if decoding fails.
 * @param str The base64 encoded string.
 * @returns The decoded string.
 */
function decodeBase64(str: string | null | undefined): string {
    if (!str) return '';
    try {
        return atob(str);
    } catch (e) {
        // This can happen if the string is not valid base64
        return str;
    }
}


/**
 * Calls the Judge0 API to run code against all test cases for a problem.
 * This version is refactored to be more robust and simpler.
 * @param problemId The ID of the problem.
 * @param code The user's source code.
 * @returns A promise that resolves to a RunCodeResponse object.
 */
export const runCode = async (problemId: string, code: string): Promise<RunCodeResponse> => {
    const problem = getProblemById(problemId);
    if (!problem) {
        return { error: `Problem with ID ${problemId} not found.` };
    }
    
    const languageId = languageIdMap[problem.solutionCode.language];
    if (!languageId) {
        return { error: `Unsupported language: ${problem.solutionCode.language}` };
    }

    try {
        // Create an array of promises, one for each test case submission.
        // These will run in parallel.
        const submissionPromises = problem.testCases.map(async (tc) => {
            // Use wait=true to get the result in one call, which is simpler and more robust.
            // Use fields=* to get all details.
            const submissionUrl = `${JUDGE0_API_URL}/submissions?base64_encoded=true&wait=true&fields=*`;
            
            const submissionBody = {
                source_code: btoa(code),
                language_id: languageId,
                stdin: btoa(tc.input),
                expected_output: btoa(tc.expectedOutput), // Let Judge0 do the comparison
            };
            
            const response = await fetch(submissionUrl, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json', 
                    'X-RapidAPI-Host': JUDGE0_API_HOST, 
                    'X-RapidAPI-Key': JUDGE0_API_KEY 
                },
                body: JSON.stringify(submissionBody),
            });
            
            if (!response.ok) {
                // If the response is not OK, try to get more error details from the body.
                const errorBody = await response.text();
                console.error("Judge0 API Error:", response.status, response.statusText, errorBody);
                throw new Error(`API Error: ${response.status}. Please check the console for details.`);
            }

            const result = await response.json();

            // Status 6: Compile Error
            if (result.status.id === 6) {
                return { pass: false, output: `Compile Error:\n${decodeBase64(result.compile_output)}` };
            }
            // Statuses 7-12 are various runtime errors
            if (result.status.id > 6 && result.status.id < 13) {
                 const errorOutput = decodeBase64(result.stderr);
                 return { pass: false, output: `Runtime Error: ${result.status.description}\n${errorOutput}` };
            }
             // Any other error status
            if (result.status.id > 4) {
                 return { pass: false, output: `Execution Error: ${result.status.description}` };
            }
            
            // Status 3: Accepted. Status 4: Wrong Answer.
            const pass = result.status.id === 3;
            const actualOutput = decodeBase64(result.stdout || '').trim();

            return { pass, output: actualOutput };
        });

        // Wait for all test cases to finish running
        const results = await Promise.all(submissionPromises);
        return { results };

    } catch (e: any) {
        console.error("Error during code execution with Judge0:", e);
        // Provide a user-friendly error message.
        return { error: `An unexpected error occurred during execution. This could be a network issue or an API configuration problem. Message: ${e.message}` };
    }
};
