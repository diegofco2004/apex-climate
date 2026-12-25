import { registerHooks } from "node:module";

// Next.js provides "server-only" during a build. Plain Node.js can't find it, so tests get an empty
// module. Import this file first, then load the server module with a dynamic import.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") return { url: "data:text/javascript,", shortCircuit: true };
    return nextResolve(specifier, context);
  },
});
