/// <reference lib="webworker" />
// The lab's server, running in its own thread. The page can only reach it by sending messages.
import { PGlite } from "@electric-sql/pglite";
import type { FromServer, Span, ToServer } from "../protocol.ts";
import schema from "../server/schema.sql?raw";
import seed from "../server/seed.sql?raw";
import { createServer, type LabServer } from "../server/server.ts";
import postgres from "./postgres.json";

const send = (message: FromServer) => self.postMessage(message);
let spanId = 0;
let requests = 0;

async function download() {
  const base = `${import.meta.env.BASE_URL}postgres/${postgres.version}/`;
  let loaded = 0;
  const unpacked = async (file: string, type: string) => {
    const response = await fetch(`${base}${file}.bin`);
    if (!response.ok || !response.body) throw new Error(`Could not download ${file} (${response.status})`);
    const counted = response.body.pipeThrough(new TransformStream<Uint8Array<ArrayBuffer>, Uint8Array<ArrayBuffer>>({
      transform(chunk, controller) {
        loaded += chunk.length;
        send({ kind: "progress", loaded, total: postgres.bytes });
        controller.enqueue(chunk);
      },
    }));
    return new Response(counted.pipeThrough(new DecompressionStream("gzip")), { headers: { "content-type": type } });
  };
  const [pgliteWasmModule, initdbWasmModule, fsBundle] = await Promise.all([
    unpacked("pglite.wasm", "application/wasm").then((r) => WebAssembly.compileStreaming(r)),
    unpacked("initdb.wasm", "application/wasm").then((r) => WebAssembly.compileStreaming(r)),
    unpacked("pglite.data", "application/octet-stream").then((r) => r.blob()),
  ]);
  return { pgliteWasmModule, initdbWasmModule, fsBundle };
}

const starting: Promise<LabServer> = (async () => {
  const files = await download();
  const started = performance.now();
  const pg = await PGlite.create(files);
  const server = await createServer(pg, {
    schema: `${schema}\n${seed}`,
    emit: (span) => send({ kind: "span", span: { id: ++spanId, ...span } as Span }),
    changed: () => send({ kind: "changed" }),
  });
  const { rows } = await pg.query<{ v: string }>("select split_part(version(), ' ', 2) as v");
  send({ kind: "ready", version: rows[0].v, bootMs: performance.now() - started });
  return server;
})();
starting.catch((error) => send({ kind: "crashed", message: error instanceof Error ? error.message : String(error) }));

async function answer(server: LabServer, message: ToServer) {
  switch (message.kind) {
    case "request": return server.handle(message.request, message.quiet ? "" : (message.request.headers["X-Trace-Id"] ?? `req-${++requests}`));
    case "sql": return server.sql(message.text);
    case "snapshot": return server.snapshot();
    case "provider": server.provider.mode = message.mode; send({ kind: "changed" }); return;
  }
}

self.onmessage = async ({ data }: MessageEvent<ToServer>) => {
  try {
    send({ kind: "reply", id: data.id, value: await answer(await starting, data) });
  } catch (error) {
    send({ kind: "reply", id: data.id, error: error instanceof Error ? error.message : String(error) });
  }
};
