// Shared TypeScript types used across the entire framework
// Defines: Middleware, CliffPlugin, RouteDefinition, GuardFn, HttpMethod, CliffConfig
// TODO: define and export all core types

import type { Context } from './context';

export type Middleware = (ctx: Context, next: () => Promise<Response>) => Promise<Response>;

export interface CliffPlugin {
  name: string;
  register: (app: any) => void | Promise<void>;
}

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | 'OPTIONS';

export interface RouteDefinition {
  method: HttpMethod;
  path: string;
  handlers: Array<(ctx: Context) => Promise<Response> | Response>;
  guards?: GuardFn[];
  schema?: {
    body?: any;
    query?: any;
    params?: any;
  };
  meta?: {
    description?: string;
    tags?: string[];
    returns?: Array<{ status: number; schema: any }>;
  };
}

export type GuardFn = (ctx: Context) => Promise<boolean> | boolean;
