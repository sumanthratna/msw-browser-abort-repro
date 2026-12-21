import { http, HttpResponse } from "msw";
import { setupWorker } from "msw/browser";

const entered = Promise.withResolvers();
const handlerResult = Promise.withResolvers();
const worker = setupWorker(
  http.get("/slow", async ({ request }) => {
    const observedAbort = new Promise((resolve) => {
      if (request.signal.aborted) return resolve(true);
      const timer = setTimeout(() => resolve(false), 1000);
      request.signal.addEventListener("abort", () => {
        clearTimeout(timer);
        resolve(true);
      }, { once: true });
    });
    entered.resolve();
    handlerResult.resolve(await observedAbort);
    return new HttpResponse(null, { status: 204 });
  }),
);

await worker.start({ quiet: true, onUnhandledFrame: "bypass" });
const controller = new AbortController();
const pageResult = fetch("/slow", { signal: controller.signal }).then(
  (response) => String(response.status),
  (error) => error.name,
);
await entered.promise;
controller.abort();

const result = [
  `page fetch: ${await pageResult}`,
  `handler observed abort within 1000 ms: ${await handlerResult.promise}`,
];
document.querySelector("#output").textContent = result.join("\n");
result.forEach((line) => console.log(line));
