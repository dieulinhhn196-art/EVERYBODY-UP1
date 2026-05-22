/**
 * Frontend Gemini Service
 * 
 * Communicates with the `/api/gemini` Serverless Function.
 * Avoids direct client-side imports or instantiation of `@google/genai`.
 */

export interface GeminiResponse {
  text: string;
  error?: string;
}

/**
 * Generates text using the Gemini API by calling the backend Serverless Function.
 * 
 * @param prompt The string prompt to send to Gemini
 * @returns The generated response text
 */
export async function generateGeminiText(prompt: string): Promise<string> {
  try {
    const response = await fetch("/api/gemini", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ prompt }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    const data: GeminiResponse = await response.json();
    return data.text;
  } catch (error: any) {
    console.error("Error calling backend Gemini service:", error);
    throw error;
  }
}
