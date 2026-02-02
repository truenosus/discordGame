// web/src/app/api/daily-challenge/route.ts
import { NextResponse } from 'next/server';
import { fetchNewspapers } from '@/lib/chroniclingAmerica';
import OpenAI from 'openai';
import { createClient } from '@supabase/supabase-js';

// Helper function to get a deterministic random number based on a seed
function seededRandom(seed: string): () => number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    const char = seed.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  let seedValue = hash;
  return function() {
    seedValue = (seedValue * 9301 + 49297) % 233280;
    return seedValue / 233280;
  };
}

const getQwenClient = () => {
  const apiKey = process.env.QWEN_API_KEY;
  const baseUrl = process.env.QWEN_API_BASE_URL || 'https://openrouter.ai/api/v1';
  if (!apiKey) throw new Error('QWEN_API_KEY is not defined');
  return new OpenAI({ apiKey, baseURL: baseUrl });
};

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(req: Request) {
  try {
    const today = new Date();
    const dailyDate = `${today.getUTCFullYear()}-${(today.getUTCMonth() + 1).toString().padStart(2, '0')}-${today.getUTCDate().toString().padStart(2, '0')}`;

    // 1. Check Database for existing challenge
    const { data: existingChallenge } = await supabaseAdmin
      .from('daily_challenges')
      .select('questions')
      .eq('date', dailyDate)
      .single();

    if (existingChallenge) {
      console.log(`Serving daily challenge for ${dailyDate} from Database.`);
      return NextResponse.json(existingChallenge.questions);
    }

    console.log(`Generating new chronological daily challenge for ${dailyDate}...`);
    const random = seededRandom(dailyDate);

    // 2. Journey Through Time Selection Logic
    // Define available decades (limiting to where we have good data coverage)
    const availableDecades = [1880, 1890, 1900, 1910, 1920, 1930, 1940, 1950, 1960, 1970, 1980, 1990, 2000];
    
    // Pick 5 distinct decades randomly but keep them chronological
    const selectedDecades = [...availableDecades]
      .sort(() => random() - 0.5)
      .slice(0, 5)
      .sort((a, b) => a - b); // Crucial: Sort chronologically

    const qwenClient = getQwenClient();

    // 3. Parallel Generation (one per decade)
    const questionPromises = selectedDecades.map(async (decade, index) => {
      // Pick a random year within that decade
      const year = decade + Math.floor(random() * 10);
      const isReal = random() > 0.5; // 50/50 chance for REAL/FAKE

      // Always fetch a real article to either use directly or as context for a fake one
      const fetchedArticles = await fetchNewspapers(year, undefined, undefined, 'news');
      let realArticle;
      
      if (!fetchedArticles || fetchedArticles.length === 0) {
        // Fallback if no data for that specific year/decade
        realArticle = {
          headline: `Significant Progress Reported in Major Industry`,
          date: `${year}-06-15`,
          pageUrl: '', issueUrl: '', title: ''
        } as any;
      } else {
        // Pick a random article from the fetched results
        realArticle = fetchedArticles[Math.floor(random() * fetchedArticles.length)];
      }

      if (isReal) {
        return {
          id: index + 1, // temporary ID, will fix later if needed
          headline: realArticle.headline,
          date: realArticle.date,
          isReal: true,
        };
      } else {
        // Generate Fake Headline using the real one as era-context
        const systemPrompt = `
            You are a journalist from the year ${year}. Write a short newspaper headline in the style of that era.
            CRITICAL: Use ONLY vocabulary and cultural references appropriate for ${year}.
            Do NOT use markdown (bolding, quotes). Return ONLY the plain text.
            The topic should be a believable but fake news event from that year.
        `;
        const userPrompt = `Generate a fake news headline for ${year} that contrasts with this real headline: "${realArticle.headline}"`;

        const completion = await qwenClient.chat.completions.create({
          model: "qwen/qwen-turbo",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
          ],
          temperature: 0.8,
          max_tokens: 40,
        });

        return {
          id: index + 1,
          headline: completion.choices[0].message.content?.trim() || "Local Discovery Sparks Community Interest",
          date: realArticle.date,
          isReal: false,
        };
      }
    });

    const questions = await Promise.all(questionPromises);

    // Sort questions chronologically by date
    questions.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Re-assign IDs after sort
    questions.forEach((q, i) => q.id = i + 1);

    // 4. Save and Return
    const { error: insertError } = await supabaseAdmin
      .from('daily_challenges')
      .insert({ date: dailyDate, questions });

    if (insertError) console.error("Cache Insert Error:", insertError);

    return NextResponse.json(questions);
  } catch (error) {
    console.error('Error generating daily challenge:', error);
    return NextResponse.json({ error: 'Failed to generate' }, { status: 500 });
  }
}
