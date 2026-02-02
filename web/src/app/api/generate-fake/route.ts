import OpenAI from 'openai';
import { NextResponse } from 'next/server';

const getQwenClient = () => {
  const apiKey = process.env.QWEN_API_KEY;
  const baseUrl = process.env.QWEN_API_BASE_URL || 'https://openrouter.ai/api/v1'; // Default to OpenRouter URL

  if (!apiKey) {
    throw new Error('QWEN_API_KEY is not defined');
  }

  return new OpenAI({
    apiKey: apiKey,
    baseURL: baseUrl, // Set the base URL for OpenRouter/Qwen
  });
};

export async function POST(req: Request) {
  try {
    const { year, realArticle } = await req.json();
    const qwenClient = getQwenClient(); // Use the Qwen client

    const systemPrompt = `
      You are a journalist from the year ${year}.
      Write a short news snippet (2-3 sentences) in the style of that era.
      CRITICAL: Use ONLY vocabulary, slang, and cultural references appropriate for ${year}.
      Do NOT use modern terms like "AI", "social media", "internet", "smartphone", or contemporary political jargon.
      Mimic the tone of newspapers from that decade (e.g., 1920s formal/sensationalist, 1950s optimistic/proper, 1980s punchy).
      The topic should be a believable but fake news event from that year.
    `;

    const userPrompt = `
      Create a fake news article snippet that contrasts with this real one from ${year}:
      "${realArticle}"
    `;

    const completion = await qwenClient.chat.completions.create({ // Use qwenClient
      model: "qwen/qwen-turbo", // IMPORTANT: This model name might need to be adjusted based on available Qwen models on OpenRouter.
                                // Common Qwen models on OpenRouter might include 'qwen/qwen-turbo', 'qwen/qwen-max', etc.
                                // Please verify the exact model name from OpenRouter's documentation or models list.
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 150,
    });

    const fakeContent = completion.choices[0].message.content;

    return NextResponse.json({ fakeContent });
  } catch (error) {
    console.error('Error generating fake news:', error);
    return NextResponse.json({ error: 'Failed to generate fake news' }, { status: 500 });
  }
}
