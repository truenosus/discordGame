export interface HistoricalArticle {
  title: string;
  date: string;
  content: string;
  sourceUrl: string;
  year: number;
}

export async function fetchRandomHistoricalNews(year: number, keywords?: string): Promise<HistoricalArticle> {
  // Call our local API route instead of directly calling Chronicling America
  const localApiUrl = `/api/chronicling-america?year=${year}${keywords ? `&keywords=${encodeURIComponent(keywords)}` : ''}`;
  
  const response = await fetch(localApiUrl);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch from local API: ${response.statusText}`);
  }

  const data = await response.json(); // This data will be the array of NewspaperPage

  if (!data || data.length === 0) {
    throw new Error(`No articles found for year ${year} from local API.`);
  }

  // Pick a random page from the results returned by our local API
  const randomItem = data[Math.floor(Math.random() * data.length)];
  
  // The local API route already fetches and processes the data,
  // so we can directly use the content from randomItem.
  return {
    title: randomItem.title,
    date: randomItem.date,
    content: randomItem.snippet || randomItem.essay, // Use snippet if available, otherwise essay
    sourceUrl: randomItem.pageUrl, // Use pageUrl or issueUrl as appropriate
    year: year
  };
}
