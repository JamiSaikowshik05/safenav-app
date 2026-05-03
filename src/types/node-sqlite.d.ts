declare module "node:sqlite" {
  export class DatabaseSync {
    constructor(path: string);
    exec(sql: string): void;
    prepare(sql: string): StatementSync;
  }

  export class StatementSync {
    get(...params: unknown[]): Record<string, unknown>;
    all(...params: unknown[]): Array<Record<string, unknown>>;
    run(...params: unknown[]): { lastInsertRowid: number | bigint };
  }
}
