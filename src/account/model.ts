export type Role = "member" | "admin";

export interface User {
  id: number;
  login: string;
  name: string;
  role: Role;
  active: number;
}

export interface AccountStatement {
  bind(...args: (string | number)[]): AccountStatement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<{ meta: { changes: number } }>;
}

export interface AccountDatabase {
  prepare(query: string): AccountStatement;
}
