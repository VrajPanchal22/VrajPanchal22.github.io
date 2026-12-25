// Copies short pieces of my public code into the site, with a link to the exact lines.
// Usage: node scripts/excerpts.mjs   (reads the files from GitHub)
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const wanted = [
  ["signature", "ai-code-review-assistant", "backend-node/src/webhook/webhook.service.ts", "    const expectedHmac = crypto", "      throw new ForbiddenException('Invalid webhook signature');", "ts", 1],
  ["enqueue", "ai-code-review-assistant", "backend-node/src/queue/pr-review-queue.service.ts", "    const jobId = `", "    });", "ts"],
  ["unrecoverable", "ai-code-review-assistant", "backend-node/src/reviews/review-run.service.ts", "      await this.reviewsService.saveFailedReview({", "      throw err instanceof Error ? err : new Error(reason);", "ts"],
  ["circuit", "ai-code-review-assistant", "ai-service-python/app/gateway/circuit.py", "    def allow(self) -> bool:", "                self._failures = 0  # reset count after trip", "py"],
  ["fallback", "ai-code-review-assistant", "ai-service-python/app/gateway/gateway.py", "                    except BaseException as e:", "                        break", "py", 0, "            if any_attempt:"],
  ["parsing", "ai-code-review-assistant", "ai-service-python/app/review_agents/parsing.py", "    m = re.search(", "    if not isinstance(data, list):", "py", 1],
  ["entity", "ai-code-review-assistant", "backend-node/src/database/entities/pull-request.entity.ts", "@Entity('pull_requests')", "  headSha: string;", "ts"],
  ["reply", "gemini-chatbot", "gemini-chatbot-backend/services/message.service.ts", "export const getAndSaveBotResponseService", "    botResponse = await messageRepository.save(botResponse);", "ts"],
  ["optimistic", "gemini-chatbot", "gemini-chatbot-frontend/components/Chat.tsx", "      const newChatData = {", "        await saveUserMessage(newChatData);", "ts"],
  ["codeblocks", "gemini-chatbot", "gemini-chatbot-frontend/components/Chat.tsx", "        const [language, ...codeLines]", "        );", "ts"],
  ["password", "gemini-chatbot", "gemini-chatbot-backend/helpers/helpers.ts", "export class encrypt {", '    return jwt.sign(payload, JWT_SECRET, { expiresIn: "1d" });', "ts", 2],
];

const gh = (...args) => execFileSync("gh", ["api", ...args], { encoding: "utf8" });
const shas = {}, sources = {}, out = {};
for (const [id, repo, path, first, last, language, extra = 0, before] of wanted) {
  shas[repo] ??= gh(`repos/VrajPanchal22/${repo}/commits/HEAD`, "--jq", ".sha").trim();
  sources[path] ??= gh(`repos/VrajPanchal22/${repo}/contents/${path}?ref=${shas[repo]}`, "-H", "Accept: application/vnd.github.raw").replaceAll("\r\n", "\n").split("\n");
  const lines = sources[path];
  const from = lines.findIndex((l) => l.startsWith(first));
  // `before` moves the end to the last match in front of another line.
  const limit = !before ? lines.length : before === "$" ? lines.length : lines.findIndex((l) => l.startsWith(before));
  const to = before ? lines.findLastIndex((l, i) => i < limit && l.startsWith(last)) : lines.findIndex((l, i) => i > from && l.startsWith(last));
  if (from < 0 || to < from) throw new Error(`Excerpt "${id}" was not found in ${path}`);
  const piece = lines.slice(from, to + 1 + extra);
  const indent = Math.min(...piece.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
  out[id] = { path, language, line: from + 1, code: piece.map((l) => l.slice(indent)).join("\n"), url: `https://github.com/VrajPanchal22/${repo}/blob/${shas[repo]}/${path}#L${from + 1}-L${to + 1 + extra}` };
}
writeFileSync("src/data/excerpts.json", JSON.stringify(out, null, 1) + "\n");
console.log(Object.entries(out).map(([id, e]) => `${id}: ${e.code.split("\n").length} lines`).join(", "));
