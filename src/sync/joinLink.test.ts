import { describe, expect, it } from "vitest";
import { canShareJoinLink, isJoinHash, joinUrl } from "@/sync/joinLink";

describe("join link", () => {
  it("is the origin plus #join, and is recognised from its own hash", () => {
    const url = new URL(joinUrl("https://songs.example.app"));
    expect(url.pathname).toBe("/");
    expect(url.search).toBe("");
    expect(isJoinHash(url.hash)).toBe(true);
  });

  it("does not mistake other hashes or none for a join link", () => {
    expect(isJoinHash("")).toBe(false);
    expect(isJoinHash("#")).toBe(false);
    expect(isJoinHash("#joined")).toBe(false);
  });

  it("is only shareable from a secure origin", () => {
    expect(canShareJoinLink("https://songs.example.app")).toBe(true);
    expect(canShareJoinLink("http://192.168.1.5:5173")).toBe(false);
    expect(canShareJoinLink("http://127.0.0.1:5173")).toBe(false);
  });
});
