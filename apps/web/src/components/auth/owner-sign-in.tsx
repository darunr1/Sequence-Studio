"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { Button, Input, Label } from "@contentforge/ui";

export function OwnerSignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      method="post"
      className="space-y-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const data = new FormData(event.currentTarget);
        setBusy(true);
        setError("");
        try {
          const result = await signIn("owner", {
            accessKey: data.get("accessKey"),
            redirect: false,
            redirectTo: "/app",
          });
          if (result?.ok && !result.error && result.url) {
            window.location.assign("/app");
            return;
          }
          setError("Sign-in failed. Check your owner access key.");
        } catch {
          setError("Could not reach the sign-in service. Try again.");
        }
        setBusy(false);
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="accessKey">Owner access key</Label>
        <Input
          id="accessKey"
          name="accessKey"
          type="password"
          required
          maxLength={128}
          autoComplete="current-password"
        />
      </div>
      {error && (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Opening…" : "Open Studio"}
      </Button>
    </form>
  );
}
