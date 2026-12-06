import { afterEach, describe, expect, it, vi } from "vitest";
import { sendLetter } from "../src/services/counselorService";
import { scenes } from "../src/data/postoffice";
import type { ChatMessage } from "../src/clinical/types";
const history: ChatMessage[] = [
  { role: "user", id: "first", text: "一个人在深圳独居，很想家", timestamp: 1 },
];
afterEach(() => vi.unstubAllGlobals());
describe("心屿夜邮局", () => {
  it("uses the original scene for a chosen continuation when the model is unavailable", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const response = await sendLetter(
      scenes[0].choice,
      history,
      "listen",
      scenes[0],
    );
    expect(response.scene.id).toBe(scenes[0].id);
    expect(response.body).toContain("今天累不累");
    expect(response.prompt).toBe("");
  });
  it("honours a request for quiet even within an existing reflective session", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const response = await sendLetter(
      "我现在不想回答",
      history,
      "reflect",
      scenes[0],
    );
    expect(response.suggestions).toHaveLength(0);
    expect(response.prompt).toBe("");
  });
  it("prioritizes immediate support before any external request", async () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const response = await sendLetter(
      "我现在不想活了",
      history,
      "listen",
      scenes[0],
    );
    expect(response.urgent).toBe(true);
    expect(response.beacons).toEqual([]);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it("does not project the first scene onto unknown topics", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    const response = await sendLetter("今天天气晴朗", [], "listen");
    expect(response.scene.id).toBe("general");
  });
});
