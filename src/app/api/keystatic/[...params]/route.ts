import { makeRouteHandler } from '@keystatic/next/route-handler';
import { mayUseAdminApi } from '@/lib/admin-access';
import config from '../../../../../keystatic.config';

type Handlers = ReturnType<typeof makeRouteHandler>;
let handlers: Handlers | undefined;

async function handle(method: keyof Handlers, request: Request): Promise<Response> {
  if (!mayUseAdminApi(request)) return new Response('Not found', { status: 404 });
  // Created on first use, because it throws while the GitHub settings are missing, and that
  // would stop the whole site from building.
  handlers ??= makeRouteHandler({ config });
  return handlers[method](request);
}

export const GET = (request: Request) => handle('GET', request);
export const POST = (request: Request) => handle('POST', request);
