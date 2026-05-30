import { tavily } from "@tavily/core";

export interface Source {
  title: string;
  url: string;
  content: string;
}

// Lazy init so the key is read after dotenv has loaded.
let client: ReturnType<typeof tavily> | null = null;
function tvly() {
  if (!process.env.TAVILY_API_KEY) throw new Error("TAVILY_API_KEY is not set");
  return (client ??= tavily({ apiKey: process.env.TAVILY_API_KEY }));
}

export async function webSearch(query: string, maxResults = 4): Promise<Source[]> {
  const res = await tvly().search(query, { maxResults }); // SDK is typed — your editor will autocomplete the options
  return res.results.map((r) => ({ title: r.title, url: r.url, content: r.content }));
}