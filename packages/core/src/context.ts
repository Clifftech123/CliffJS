// Context — the request/response object passed to every handler and middleware
// Wraps Bun's Request, provides: params, query, headers, body(), json(), text(), html(), redirect(), file(), get() (DI), state
// TODO: implement Context class — fresh instance per request, never shared between requests

import type { DIContainer } from './di/container';

export class Context {
  readonly req: Request;
  readonly method: string;
  readonly path: string;
  readonly params: Record<string, string>;
  readonly headers: Headers;
  readonly query: Record<string, string>;
  readonly state: Map<string, any> = new Map();
  _parsedBody: any = undefined;
  user?: any;

  private _container: DIContainer;
  private _server: any;

  constructor(req: Request, params: Record<string, string>, container: DIContainer, server: any) {
    this.req = req;
    this.method = req.method;
    const url = new URL(req.url);
    this.path = url.pathname;
    this.params = params;
    this.headers = req.headers;
    this.query = Object.fromEntries(url.searchParams.entries());
    this._container = container;
    this._server = server;
  }

  async body<T = any>(): Promise<T> {
    if (this._parsedBody !== undefined) return this._parsedBody as T;
    const contentType = this.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      this._parsedBody = await this.req.json();
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      const form = await this.req.formData();
      this._parsedBody = Object.fromEntries(form.entries());
    } else if (contentType.includes('multipart/form-data')) {
      this._parsedBody = await this.req.formData();
    } else {
      this._parsedBody = await this.req.text();
    }
    return this._parsedBody as T;
  }

  json(data: any, status: number = 200): Response {
    return new Response(JSON.stringify(data), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  text(text: string, status: number = 200): Response {
    return new Response(text, { status, headers: { 'Content-Type': 'text/plain' } });
  }

  html(html: string, status: number = 200): Response {
    return new Response(html, { status, headers: { 'Content-Type': 'text/html' } });
  }

  redirect(url: string, status: number = 302): Response {
    return Response.redirect(url, status);
  }

  file(path: string): Response {
    return new Response(Bun.file(path));
  }

  get<T = any>(token: string): T {
    return this._container.resolve<T>(token);
  }

  set(key: string, value: any) {
    this.state.set(key, value);
    return this;
  }

  getState<T = any>(key: string): T | undefined {
    return this.state.get(key) as T;
  }
}
