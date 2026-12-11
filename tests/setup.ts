import { afterEach } from "vitest";

// RTL cleanup only where a DOM exists (component tests).
afterEach(async () => {
  if (typeof document !== "undefined") {
    const { cleanup } = await import("@testing-library/react");
    cleanup();
  }
});
