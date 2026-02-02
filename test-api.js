
const fetch = require('node-fetch'); // Assuming node-fetch is available or using built-in in recent Node

async function testFetchNewspapers(year) {
  let url = `https://www.loc.gov/newspapers/?format=json`;
  let startDate = `${year}-01-01`;
  let endDate = `${year}-12-31`;

  // New logic
  url += `&dates=${startDate}/${endDate}`;
  url += `&fa=original-format:newspaper`; 
  url += `&st=random&fo=json`;

  console.log(`Testing URL: ${url}`);

  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`HTTP Error: ${response.status}`);
      return;
    }
    const data = await response.json();
    
    if (data && data.results && data.results.length > 0) {
      console.log(`Success! Found ${data.results.length} items.`);
      console.log(`First Item Date: ${data.results[0].date}`);
      console.log(`First Item Title: ${data.results[0].title}`);
    } else {
      console.log("No results found.");
    }
  } catch (error) {
    console.error("Fetch failed:", error);
  }
}

testFetchNewspapers(1950);
