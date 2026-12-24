// Saves public GitHub data to src/data/github.json. Needs a token in GITHUB_TOKEN.
// If GitHub can't be reached, the last saved file stays in place and the build continues.
import { writeFileSync } from "node:fs";

const login = "VrajPanchal22";
// Notebook files hold saved output and markup files hold page text, so both would drown out real code.
const skipLanguages = new Set(["Jupyter Notebook", "HTML", "CSS"]);
const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } } }
    repositories(first: 100, ownerAffiliations: OWNER, privacy: PUBLIC, isFork: false) {
      totalCount
      nodes { languages(first: 20) { edges { size node { name } } } }
    }
  }
}`;

try {
  if (!process.env.GITHUB_TOKEN) throw new Error("GITHUB_TOKEN is not set");
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login } }),
  });
  const body = await res.json();
  if (!res.ok || body.errors) throw new Error(JSON.stringify(body.errors ?? body));

  const { contributionsCollection, repositories } = body.data.user;
  const calendar = contributionsCollection.contributionCalendar;
  const sizes = {};
  for (const repo of repositories.nodes)
    for (const { size, node } of repo.languages.edges)
      if (!skipLanguages.has(node.name)) sizes[node.name] = (sizes[node.name] ?? 0) + size;
  const total = Object.values(sizes).reduce((a, b) => a + b, 0) || 1;

  const data = {
    fetchedAt: new Date().toISOString().slice(0, 10),
    contributions: calendar.totalContributions,
    weeks: calendar.weeks.map((w) => w.contributionDays.map((d) => [d.date, d.contributionCount])),
    repoCount: repositories.totalCount,
    languages: Object.entries(sizes)
      .map(([name, size]) => ({ name, share: Math.round((size / total) * 1000) / 10 }))
      .filter((l) => l.share >= 1)
      .sort((a, b) => b.share - a.share),
  };
  writeFileSync("src/data/github.json", JSON.stringify(data) + "\n");
  console.log(`Saved ${data.repoCount} repositories and ${data.contributions} contributions`);
} catch (error) {
  console.warn(`Keeping the saved GitHub data: ${error.message}`);
}
