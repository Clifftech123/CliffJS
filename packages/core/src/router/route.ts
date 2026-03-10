// Route definition type — internal shape of a registered route
// Holds: method, path, handlers[], guards[], schema (body/query/params), meta (description/tags)
// TODO: export RouteDefinition interface and related types

import type { HttpMethod, GuardFn } from '../types';
import type { Context } from '../context';

export interface RouteOptions {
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

export interface Route {
  method: HttpMethod;
  path: string;
  handlers: Array<(ctx: Context) => Promise<Response> | Response>;
  guards: GuardFn[];
  schema?: RouteOptions['schema'];
  meta?: RouteOptions['meta'];
}

export interface RouteMatch {
  method: HttpMethod;
  path: string;
  handlers: Array<(ctx: Context) => Promise<Response> | Response>;
  guards: GuardFn[];
  schema?: RouteOptions['schema'];
  meta?: RouteOptions['meta'];
  params: Record<string, string>;
}
