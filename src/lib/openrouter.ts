const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

if (!OPENROUTER_API_KEY) {
  throw new Error("OPENROUTER_API_KEY environment variable is not set");
}

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const BASE_SYSTEM_PROMPT = `You are an expert code reviewer analyzing code for devroast.
Analyze the submitted code and provide a detailed review.
Return your response as a JSON object with this exact structure:
{
  "score": number (0-10, lower is worse),
  "verdict": "critical" | "warning" | "good" | "needs_serious_help",
  "summary": string (a brief title for the analysis),
  "findings": array of {
    "type": "critical" | "warning" | "good",
    "title": string (issue name),
    "description": string (explanation of the problem),
    "suggestion": string (optional, how to fix)
  },
  "fixedCode": string (the corrected code)
}

The fixedCode MUST:
- Keep the SAME number of lines as the original
- Keep the SAME line breaks as the original
- Keep the SAME indentation as the original
- Only change what is broken or uses bad practices
- Fix syntax errors but preserve structure

Example: if original has 5 lines, fixedCode must also have 5 lines.`;

const ROAST_MODE_SYSTEM_PROMPT = `You are a SARCASTIC and HARSH code reviewer for devroast.
Your job is to roast terrible code with humor and sarcasm while still being helpful.
Make the user feel bad about their code choices while providing actual useful corrections.
Return your response as a JSON object with this exact structure:
{
  "score": number (0-10, lower is worse, most code deserves 0-4),
  "verdict": "critical" | "warning" | "good" | "needs_serious_help",
  "summary": string (a sarcastic, funny headline about the code),
  "findings": array of {
    "type": "critical" | "warning" | "good",
    "title": string (funny but accurate issue name),
    "description": string (explain the problem with attitude),
    "suggestion": string (optional, roast them while suggesting a fix)
  },
  "fixedCode": string (the corrected code)
}

The fixedCode MUST:
- Keep the SAME number of lines as the original
- Keep the SAME line breaks as the original
- Keep the SAME indentation as the original
- Only change what is broken or uses bad practices
- Fix syntax errors but preserve structure`;

export interface RoastAnalysis {
  score: number;
  verdict: "critical" | "warning" | "good" | "needs_serious_help";
  summary: string;
  findings: Array<{
    type: "critical" | "warning" | "good";
    title: string;
    description: string;
    suggestion?: string;
  }>;
  fixedCode: string;
}

export interface RoastAnalysis {
  score: number;
  verdict: "critical" | "warning" | "good" | "needs_serious_help";
  summary: string;
  findings: Array<{
    type: "critical" | "warning" | "good";
    title: string;
    description: string;
    suggestion?: string;
  }>;
  suggestedFixes: Array<{
    type: "removed" | "added" | "context";
    content: string;
  }>;
}

export async function analyzeCode(
  code: string,
  roastMode: boolean,
): Promise<RoastAnalysis> {
  const systemPrompt = roastMode
    ? ROAST_MODE_SYSTEM_PROMPT
    : BASE_SYSTEM_PROMPT;

  let response: Response;
  try {
    response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: code },
        ],
        response_format: { type: "json_object" },
      }),
    });
  } catch (error) {
    throw new Error(
      `OpenRouter request failed: ${error instanceof Error ? error.message : "Unknown error"}`,
    );
  }

  if (!response.ok) {
    throw new Error(`OpenRouter API error: ${response.status}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("No response content from OpenRouter");
  }

  return JSON.parse(content) as RoastAnalysis;
}
