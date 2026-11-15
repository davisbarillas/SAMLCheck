// Source for the Vercel serverless function.
// This file is esbuild-bundled (all local modules inlined) into `api/index.js`
// by the build step, leaving only bare node_modules imports for Vercel to trace.
import type { IncomingMessage, ServerResponse } from "http";
import { createApp } from "./app";

let appPromise: Promise<{ app: any }> | undefined;

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
) {
  if (!appPromise) {
    appPromise = createApp();
  }
  const { app } = await appPromise;
  return app(req, res);
}
