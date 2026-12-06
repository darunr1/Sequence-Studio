import { expect, it } from "vitest";
import { videoSteps } from "./video-steps";

it("guides a new workspace through the prerequisites in order", () => {
  const steps = videoSteps("demo", { brand: false, rendered: false });
  expect(steps.map((step) => step.label)).toEqual([
    "Brand",
    "Campaign",
    "Idea",
    "Generate",
    "Download",
  ]);
  expect(steps.filter((step) => step.href).map((step) => step.href)).toEqual(["/w/demo/brand"]);
  expect(
    videoSteps("demo", { brand: true, rendered: false }).find((step) => step.current)?.href,
  ).toBe("/w/demo/campaigns");
});

it("routes to strategy, ideas and the selected video without guessing a download occurred", () => {
  const campaign = { id: "c1", strategy: false, hasIdeas: false };
  const progress = { brand: true, campaign, rendered: false };
  expect(videoSteps("demo", progress).find((step) => step.current)?.action).toContain("strategy");
  campaign.strategy = true;
  expect(videoSteps("demo", progress).find((step) => step.current)?.href).toBe("/w/demo/campaigns");
  campaign.hasIdeas = true;
  expect(videoSteps("demo", progress).find((step) => step.current)?.href).toBe(
    "/w/demo/ideas?campaignId=c1",
  );
  for (const rendered of [false, true]) {
    const next = videoSteps("demo", { ...progress, contentId: "v1", rendered }).find(
      (step) => step.current,
    );
    expect(next?.label).toBe(rendered ? "Download" : "Generate");
    expect(next?.href).toBe("/w/demo/studio?contentId=v1");
  }
});
