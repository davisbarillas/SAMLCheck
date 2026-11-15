import { createApp } from "./app";
import { log } from "./log";

// Standalone entrypoint: build the app and start listening.
// (Serverless deployments import `createApp` from ./app directly instead.)
(async () => {
  const { server } = await createApp();

  // ALWAYS serve the app on the port specified in the environment variable PORT.
  // Default to 5000 if not specified.
  const port = parseInt(process.env.PORT || '5000', 10);

  server.listen(
    {
      port,
      host: "0.0.0.0",
      // reusePort is not supported on Windows; enable it only elsewhere.
      reusePort: process.platform !== "win32",
    },
    () => {
      log(`serving on port ${port}`);
    }
  );
})();
