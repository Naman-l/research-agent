import "dotenv/config";
import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { callModel } from "./llm";
import { webSearch } from "./search";

async function research(question: string) {
  console.log("\n🔎 searching…");
  const sources = await webSearch(question, 4);
  console.log(`   found ${sources.length} sources`);

  // Numbered context the model can cite from.
  const context = sources
    .map((s, i) => `[${i + 1}] ${s.title} — ${s.url}\n${s.content}`)
    .join("\n\n");

  const reply = await callModel({
    temperature: 0.3,
    messages: [
      {
        role: "system",
        content:
          "You are a research assistant. Using ONLY the numbered sources, write a concise brief. " +
          "Cite every claim inline with [n]. If the sources don't answer the question, say so plainly. " +
          "Format: **TL;DR** (2 sentences), **Key findings** (bullets), nothing else. /no_think",
      },
      { role: "user", content: `Question: ${question}\n\nSources:\n${context}` },
    ],
  });

  console.log("\n" + "─".repeat(64));
  console.log(reply.content);
  console.log("─".repeat(64) + "\nSources:");
  sources.forEach((s, i) => console.log(`  [${i + 1}] ${s.url}`));
}

const rl = readline.createInterface({ input: stdin, output: stdout });
const q = await rl.question("research question> ");
rl.close();
await research(q);