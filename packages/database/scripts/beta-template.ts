import { prisma } from "../src/client";
try {
  const template = await prisma.renderTemplate.findFirst({
    where: { workspaceId: null, key: "EDUCATIONAL_LIST" },
  });
  if (!template)
    await prisma.renderTemplate.create({
      data: {
        key: "EDUCATIONAL_LIST",
        name: "Educational list",
        description: "Numbered learning beats with animated text and brand-safe colors.",
        config: { captions: "bold-bottom", safeArea: true, introSeconds: 1, outroSeconds: 2 },
      },
    });
} finally {
  await prisma.$disconnect();
}
