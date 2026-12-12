import { expect, test } from "vitest";
import worker, { homeRedirect } from "#source/worker.ts";

const REDIRECT_STATUS_NUMBER = 302;

test("a missing page sends the visitor to the home page and keeps the campaign", () => {
  const response = homeRedirect("https://giftshop.example/missing/page?utm_source=ads");
  expect(response.status).toBe(REDIRECT_STATUS_NUMBER);
  expect(response.headers.get("location")).toBe("https://giftshop.example/?utm_source=ads");
});

test("the Worker answers every request it receives with that redirect", () => {
  const response = worker.fetch(new Request("https://giftshop.example/old"));
  expect(response.headers.get("location")).toBe("https://giftshop.example/");
});
