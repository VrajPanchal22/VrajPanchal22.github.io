import type { PGlite, Transaction } from "@electric-sql/pglite";
import type { Emit } from "../protocol.ts";

export interface Queryable { query<T>(sql: string, params?: unknown[]): Promise<T[]> }

const tidy = (sql: string) => {
  const lines = sql.replace(/^\n+|\s+$/g, "").split("\n");
  const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length));
  return lines.map((l) => l.slice(indent)).join("\n");
};

/** Runs queries and records each one: the statement, its values, the rows and the time it took. */
export class Database {
  private pg: PGlite;
  private emit: Emit;
  constructor(pg: PGlite, emit: Emit) {
    this.pg = pg;
    this.emit = emit;
  }

  private record(target: Pick<PGlite | Transaction, "query">, trace: string): Queryable {
    return {
      query: async <T>(sql: string, params: unknown[] = []) => {
        const statement = tidy(sql);
        const title = statement.match(/^\s*(\w+)/)![1].toUpperCase();
        const started = performance.now();
        const done = (ok: boolean, detail: string) => this.emit({ trace, layer: "database", title, detail, sql: statement, params, ms: performance.now() - started, ok });
        try {
          const result = await target.query<T>(sql, params);
          const count = result.rows.length || result.affectedRows || 0;
          done(true, `${count} ${count === 1 ? "row" : "rows"}`);
          return result.rows;
        } catch (error) {
          done(false, error instanceof Error ? error.message : String(error));
          throw error;
        }
      },
    };
  }

  read(trace: string) { return this.record(this.pg, trace); }

  /** Everything inside happens, or none of it does. An error rolls the whole block back. */
  async transaction<T>(trace: string, work: (db: Queryable) => Promise<T>): Promise<T> {
    this.emit({ trace, layer: "database", title: "BEGIN", ok: true });
    try {
      const result = await this.pg.transaction((tx) => work(this.record(tx, trace)));
      this.emit({ trace, layer: "database", title: "COMMIT", ok: true });
      return result;
    } catch (error) {
      this.emit({ trace, layer: "database", title: "ROLLBACK", detail: "Nothing from this transaction was kept", ok: false });
      throw error;
    }
  }
}
