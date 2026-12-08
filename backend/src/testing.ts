import type { Hono } from "hono";
import type { Env, SideEffects } from "./env.ts";

// biome-ignore lint/suspicious/noExplicitAny: Type magic, walk away
type RoutePaths<T> = T extends Hono<any, infer S, any> ? keyof S : never;

type TestingProps<Router extends Hono<Env>> = {
  route: RoutePaths<Router>;
  body?: unknown;
  env?: Partial<SideEffects>;
  headers?: HeadersInit;
};

export class HonoTester<Router extends Hono<Env>> {
  constructor(private routes: Router) {}

  get({ route, headers, env = {} }: TestingProps<Router>) {
    return this.routes.request(route as string, { headers }, env);
  }

  postJson({ route, body, headers, env = {} }: TestingProps<Router>) {
    return this.routes.request(
      route as string,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify(body),
      },
      env,
    );
  }
}
