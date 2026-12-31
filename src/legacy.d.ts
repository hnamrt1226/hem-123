declare module '*/pixel.mjs' {
  export function actor(c: any, x: number, y: number, id?: number, t?: number): void;
  export function room(c: any, o?: { state?: string; id?: number; ac?: boolean; plant?: boolean; loft?: boolean; night?: boolean; t?: number }): void;
}
declare module '*/tenants.mjs' {
  export function applicants(seed: number, batch: number, count?: number): { id: string; name: string; look: number; job: string; household: string; size: number; bikes: number; need: string; line: string; budget: number; months: number; hidden: { habit: string; goal: string; buffer: number; temper: string; payday: number } }[];
}
declare module '*/kit.mjs' { export function loadKit(base?: string): Promise<any>; export function makeKit(m: any, a: any): any }
