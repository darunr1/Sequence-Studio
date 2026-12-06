"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { MAX_IMAGE_UPLOAD_BYTES } from "@contentforge/media/upload-validation";
import { Button } from "@contentforge/ui";

export function BrandImageUpload({
  workspaceSlug,
  brandId,
  brandName,
}: {
  workspaceSlug: string;
  brandId: string;
  brandName: string;
}) {
  const [selection, setSelection] = useState<{ file: File; url: string }>();
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<"idle" | "uploading" | "saved">("idle");
  const [error, setError] = useState("");
  const busy = status === "uploading";

  useEffect(
    () => () => {
      if (selection) URL.revokeObjectURL(selection.url);
    },
    [selection],
  );

  function choose(file?: File) {
    setReady(false);
    setStatus("idle");
    setError("");
    setSelection(undefined);
    if (!file) return;
    if (
      !["image/png", "image/jpeg"].includes(file.type) ||
      !file.size ||
      file.size > MAX_IMAGE_UPLOAD_BYTES
    ) {
      setError("Choose a nonempty PNG or JPEG up to 15 MB.");
      return;
    }
    setSelection({ file, url: URL.createObjectURL(file) });
  }

  async function upload() {
    if (!selection || status !== "idle") return;
    setStatus("uploading");
    setError("");
    const body = new FormData();
    body.set("file", selection.file);
    body.set("brandId", brandId);
    try {
      const response = await fetch(
        `/api/v1/workspaces/${encodeURIComponent(workspaceSlug)}/assets`,
        { method: "POST", body },
      );
      const result = (await response.json()) as {
        data?: { id?: string };
        error?: { message?: string };
      };
      if (response.status !== 201 || typeof result?.data?.id !== "string" || !result.data.id) {
        setError(
          typeof result?.error?.message === "string"
            ? result.error.message
            : "Image save could not be confirmed. Please retry.",
        );
        setStatus("idle");
        return;
      }
      setStatus("saved");
    } catch {
      setError("Image save could not be confirmed. Check your connection and retry.");
      setStatus("idle");
    }
  }

  return (
    <section
      aria-label={`Brand images for ${brandName}`}
      className="space-y-3 rounded-xl border p-4 text-sm"
    >
      <label className="block font-medium">
        Upload an image for {brandName}
        <input
          type="file"
          accept="image/png,image/jpeg"
          disabled={busy}
          className="mt-2 block w-full"
          onChange={(event) => choose(event.currentTarget.files?.[0])}
        />
      </label>
      <p className="text-muted-foreground">
        PNG or JPEG, up to 15 MB. Saved images stay in this workspace and aren’t added to scenes
        automatically.
      </p>
      {selection && (
        <Image
          key={selection.url}
          loading="eager"
          onLoad={() => setReady(true)}
          unoptimized
          src={selection.url}
          alt={`Preview of ${selection.file.name}`}
          width={240}
          height={160}
          className="h-40 max-w-full rounded-lg border object-contain"
          onError={() => {
            setSelection(undefined);
            setError("Unable to preview this image. Choose a valid PNG or JPEG.");
          }}
        />
      )}
      <Button type="button" disabled={!ready || !selection || status !== "idle"} onClick={upload}>
        {busy ? "Uploading…" : "Save image"}
      </Button>
      <p role="status">
        {busy ? "Uploading image…" : status === "saved" ? "Image saved to this workspace." : ""}
      </p>
      {error && (
        <p role="alert" className="text-destructive">
          {error}
        </p>
      )}
    </section>
  );
}
