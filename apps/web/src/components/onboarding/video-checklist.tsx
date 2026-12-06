import Link from "next/link";
import { prisma } from "@contentforge/database";
import { videoSteps } from "./video-steps";

export async function VideoChecklist({ workspaceId, slug }: { workspaceId: string; slug: string }) {
  const active = { workspaceId, deletedAt: null };
  const [brand, campaign] = await Promise.all([
    prisma.brand.findFirst({ where: active, select: { id: true } }),
    prisma.campaign.findFirst({
      where: { ...active, brand: active },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        strategyJson: true,
        ideas: {
          where: { ...active, format: "SHORT_VIDEO_9X16", status: "PROPOSED" },
          take: 1,
          select: { id: true },
        },
        contentItems: {
          where: { ...active, primaryFormat: "SHORT_VIDEO_9X16" },
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            variants: {
              where: { ...active, isPrimary: true },
              take: 1,
              select: {
                renderJobs: {
                  where: { workspaceId, status: "SUCCEEDED" },
                  orderBy: { createdAt: "desc" },
                  take: 1,
                  select: { outputs: { take: 1, select: { id: true } } },
                },
              },
            },
          },
        },
      },
    }),
  ]);
  const content = campaign?.contentItems[0];
  const steps = videoSteps(slug, {
    brand: !!brand,
    campaign: campaign
      ? {
          id: campaign.id,
          strategy: !!campaign.strategyJson,
          hasIdeas: !!campaign.ideas.length || !!content,
        }
      : undefined,
    contentId: content?.id,
    rendered: !!content?.variants[0]?.renderJobs[0]?.outputs.length,
  });
  return (
    <section aria-label="Video checklist" className="bg-card space-y-3 rounded-xl border p-5">
      <h2 className="font-semibold">
        {campaign ? `Video checklist · ${campaign.name}` : "Create your first video"}
      </h2>
      <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {steps.map((step, index) => (
          <li
            key={step.label}
            aria-current={step.current ? "step" : undefined}
            className={
              step.current
                ? "border-primary bg-primary/5 rounded-lg border p-3"
                : "rounded-lg border p-3"
            }
          >
            <p className="text-muted-foreground text-xs">
              {step.done ? "✓ Done" : step.current ? "Next step" : `Step ${index + 1}`}
            </p>
            {step.href ? (
              <Link
                href={step.href}
                className="text-primary inline-block py-1 font-semibold underline"
              >
                {step.label}
              </Link>
            ) : (
              <p className="py-1 font-semibold">{step.label}</p>
            )}
            <p className="text-muted-foreground text-sm">{step.action}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
