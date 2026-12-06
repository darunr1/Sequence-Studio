interface Progress {
  brand: boolean;
  campaign?: { id: string; strategy: boolean; hasIdeas: boolean };
  contentId?: string;
  rendered: boolean;
}

export function videoSteps(slug: string, { brand, campaign, contentId, rendered }: Progress) {
  const base = `/w/${encodeURIComponent(slug)}`;
  const studio = contentId ? `studio?contentId=${encodeURIComponent(contentId)}` : "studio";
  const ideas = campaign?.hasIdeas
    ? `ideas?campaignId=${encodeURIComponent(campaign.id)}`
    : "campaigns";
  const steps = [
    {
      label: "Brand",
      action: "Create a brand profile and describe your audience.",
      path: "brand",
      done: brand,
    },
    {
      label: "Campaign",
      action: "Create a campaign with an objective and dates.",
      path: "campaigns",
      done: !!campaign,
    },
    {
      label: "Idea",
      action: campaign?.hasIdeas
        ? "Accept a short video idea on the idea board."
        : campaign?.strategy
          ? "Generate ideas, then accept a short video idea."
          : "Generate a strategy, then generate ideas and accept a short video idea.",
      path: ideas,
      done: !!contentId,
    },
    {
      label: "Generate",
      action: "Generate the script and video in Studio, then wait for Ready.",
      path: studio,
      done: rendered,
    },
    {
      label: "Download",
      action: "Open the preview and choose Download MP4.",
      path: studio,
      done: false,
    },
  ];
  const current = steps.findIndex((step) => !step.done);
  return steps.map((step, index) => ({
    ...step,
    current: index === current,
    href: index <= current ? `${base}/${step.path}` : undefined,
  }));
}
