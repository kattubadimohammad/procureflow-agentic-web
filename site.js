import { registerActions } from "./site-actions.js";

const status = document.querySelector("#assistant-status");
const siteBase = new URL("./", import.meta.url).href;

try {
  const { boot } = await import("./runtime/index.js");
  const { actions } = await boot("#agent-app", {
    originUrl: siteBase,
    sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href
  });

  // Register the site's local, read-only procurement actions after the runtime
  // has loaded the published network and created its action registry.
  registerActions(actions);
  status.textContent = "Agent runtime loaded. Add your model connection in AI model settings to start chatting.";
} catch (error) {
  status.textContent = "The assistant could not load. You can still use the procurement workspace below.";
  console.error("ProcureFlow assistant startup failed", error);
}
