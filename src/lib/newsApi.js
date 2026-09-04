const API_KEY = import.meta.env.VITE_NEWS_API_KEY;

export async function fetchNews(category = 'general', language = 'en') {
  try {
    // We filter for India (in) since you mentioned it before, or 'us' for global
    const url = `https://gnews.io/api/v4/top-headlines?category=${category}&lang=${language}&country=in&apikey=${API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.articles) {
      return data.articles;
    }
    return [];
  } catch (error) {
    console.error("News Fetch Error:", error);
    return [];
  }
}