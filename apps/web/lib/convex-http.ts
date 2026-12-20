import { ConvexHttpClient } from 'convex/browser'
import type { FunctionReference } from 'convex/server'

const REQUEST_TIMEOUT_MS = 15_000

async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new DOMException('Request timed out.', 'TimeoutError')), REQUEST_TIMEOUT_MS)

  const callerSignal = init?.signal
  if (callerSignal) {
    if (callerSignal.aborted) {
      clearTimeout(timer)
      controller.abort(callerSignal.reason)
    } else {
      callerSignal.addEventListener('abort', () => controller.abort(callerSignal.reason), { once: true })
    }
  }

  try {
    return await fetch(input, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

// One-shot HTTP calls for the public site's only two writes (contact form,
// blog view counter). Unlike ConvexReactClient this opens no WebSocket and
// keeps no subscription alive, so a visit costs Convex exactly one request.
let client: ConvexHttpClient | null = null

function getClient(): ConvexHttpClient {
  const url = process.env.NEXT_PUBLIC_CONVEX_URL
  if (!url) throw new Error('Convex is not configured.')
  client ??= new ConvexHttpClient(url, { fetch: fetchWithTimeout })
  return client
}

export function convexMutation<M extends FunctionReference<'mutation'>>(
  mutation: M,
  args: M['_args'],
): Promise<M['_returnType']> {
  try {
    return getClient().mutation(mutation, args)
  } catch (err) {
    return Promise.reject(err)
  }
}

export function convexQuery<Q extends FunctionReference<'query'>>(
  query: Q,
  args: Q['_args'],
): Promise<Q['_returnType']> {
  try {
    return getClient().query(query, args)
  } catch (err) {
    return Promise.reject(err)
  }
}
