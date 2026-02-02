import OpenAI from 'openai';

// Define types for the data we expect to receive from the Chronicling America API
export interface NewspaperPage {
  pageUrl: string;
  issueUrl: string;
  date: string; // YYYY-MM-DD
  title: string; // The original title from loc.gov (e.g., Image 1 of...)
  headline: string; // The extracted headline
  fullText?: string; // Optional: full OCR text if retrieved
}

const getQwenClient = () => {
  const apiKey = process.env.QWEN_API_KEY;
  const baseUrl = process.env.QWEN_API_BASE_URL || 'https://openrouter.ai/api/v1';

  if (!apiKey) {
    console.warn('QWEN_API_KEY is not defined in process.env, skipping AI headline extraction');
    return null;
  }
  console.log(`QWEN_API_KEY found (length: ${apiKey.length}), initializing OpenAI client with base: ${baseUrl}`);

  return new OpenAI({
    apiKey: apiKey,
    baseURL: baseUrl,
  });
};

async function extractHeadlineWithAI(text: string): Promise<string | null> {
  const qwenClient = getQwenClient();
  if (!qwenClient) {
      console.log("extractHeadlineWithAI: qwenClient is null");
      return null;
  }

  try {
    console.log("extractHeadlineWithAI: calling Qwen API...");
    // Truncate text to avoid token limits, taking a chunk from the middle where news might be
    const truncatedText = text.substring(0, 1500); 

    const completion = await qwenClient.chat.completions.create({
      model: "qwen/qwen-turbo",
      messages: [
        {
          role: "system",
          content: "You are an expert editor. Extract a single, short, catchy, and authentic-sounding newspaper headline from the provided OCR text. If no clear headline exists, summarize the most interesting topic in a headline format. Do not use quotes unless they are part of the headline. Return ONLY the headline."
        },
        {
          role: "user",
          content: `OCR Text:\n${truncatedText}`
        }
      ],
      temperature: 0.5,
      max_tokens: 50,
    });

    return completion.choices[0].message.content?.trim() || null;
  } catch (error) {
    console.error("AI Headline Extraction Failed:", error);
    return null;
  }
}

// Function to fetch newspaper pages from Chronicling America (now via loc.gov API)
export async function fetchNewspapers(
  year: number,
  month?: number, // 1-12
  day?: number,   // 1-31
  keywords?: string
): Promise<NewspaperPage[]> {
  // Base URL for loc.gov API for newspapers
  let url = `https://www.loc.gov/newspapers/?format=json`;

  // Construct dates for YYYY-MM-DD format
  let startDate = `${year}-01-01`;
  let endDate = `${year}-12-31`;

  if (month) {
    const monthStr = month.toString().padStart(2, '0');
    startDate = `${year}-${monthStr}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    endDate = `${year}-${monthStr}-${lastDay.toString().padStart(2, '0')}`;
  }
  if (day) {
    const monthStr = (month || 1).toString().padStart(2, '0');
    const dayStr = day.toString().padStart(2, '0');
    startDate = `${year}-${monthStr}-${dayStr}`;
    endDate = `${year}-${monthStr}-${dayStr}`;
  }

  // Add date parameters for the current loc.gov API using the 'dates' and 'fa' parameters
  // The 'dates' parameter works as a range: YYYY-MM-DD/YYYY-MM-DD
  url += `&dates=${startDate}/${endDate}`;
  url += `&fa=original-format:newspaper`; // Ensure we filter for newspapers specifically
  
  // Try to get random results and ensure JSON format
  url += `&st=random&fo=json`;

  console.log("Chronicling America API (loc.gov) URL:", url); // Log the constructed URL

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error("Chronicling America API (loc.gov) HTTP error:", response.status, response.statusText);
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    console.log("Chronicling America API (loc.gov) raw response data:", data); // Log the raw data

    if (data && data.results) { // loc.gov API returns 'results' array
      console.log("Chronicling America API (loc.gov) data.results length:", data.results.length); // Log results length

      const newspaperPages: NewspaperPage[] = [];
      for (const item of data.results) {
        const textServicesUrl = item.word_coordinates_url || (item.resources && item.resources.text && item.resources.text.url);

        let extractedHeadline = item.title; // Default to item.title if no better headline found
        let fullText = "";

        if (textServicesUrl) {
          const modifiedTextServicesUrl = new URL(textServicesUrl);
          modifiedTextServicesUrl.searchParams.set('full_text', '1');
          modifiedTextServicesUrl.searchParams.delete('q');
          modifiedTextServicesUrl.searchParams.delete('relevant_snippet');

          try {
            console.log(`Fetching full text from: ${modifiedTextServicesUrl.toString()}`);
            const textResponse = await fetch(modifiedTextServicesUrl.toString());
            if (textResponse.ok) {
              const textData = await textResponse.json();
              const keys = Object.keys(textData);
              const altoKey = keys[0];
              if (altoKey && textData[altoKey] && textData[altoKey].full_text) {
                fullText = textData[altoKey].full_text;
                // USE AI TO EXTRACT HEADLINE
                const aiHeadline = await extractHeadlineWithAI(fullText);
                if (aiHeadline) {
                    extractedHeadline = aiHeadline;
                } else {
                    // Fallback to regex if AI fails (though extractHeadlineFromFullText is removed, logic can be simplified or inline)
                     extractedHeadline = extractHeadlineFromFullText(fullText);
                }
              }
            }
          } catch (textError) {
            console.error(`Error fetching full text from ${modifiedTextServicesUrl.toString()}:`, textError);
          }
        }

        newspaperPages.push({
          pageUrl: item.url,
          issueUrl: item.url,
          date: item.date_issued || item.date,
          title: item.title,
          headline: extractedHeadline,
          fullText: fullText,
        });
      }
      return newspaperPages;
    }
    console.log("No results found in Chronicling America API (loc.gov) response.");
    return [];
  } catch (error) {
    console.error("Error fetching from Chronicling America API (loc.gov):", error);
    return [];
  }
}

// Keeping the old extraction as a fallback/utility
function extractHeadlineFromFullText(text: string): string {
  let cleanedText = text
    .replace(/\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const sentenceEndMatch = cleanedText.match(/(\.|!|\?)/);
  if (sentenceEndMatch && sentenceEndMatch.index !== undefined) {
    cleanedText = cleanedText.substring(0, sentenceEndMatch.index + 1);
  }

  if (cleanedText.length > 200) {
    cleanedText = cleanedText.substring(0, 200).trim();
    const lastSpace = cleanedText.lastIndexOf(' ');
    if (lastSpace > 0) {
      cleanedText = cleanedText.substring(0, lastSpace) + "...";
    } else {
      cleanedText += "...";
    }
  } else if (cleanedText.length === 0) {
      cleanedText = "No clear headline found.";
  }

  return cleanedText.charAt(0).toUpperCase() + cleanedText.slice(1);
}
