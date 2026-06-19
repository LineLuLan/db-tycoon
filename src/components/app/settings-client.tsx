"use client";

import { useEffect } from "react";
import { RotateCcw, Save } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useGameStore } from "@/lib/state/use-game-store";

export function SettingsClient() {
  const { save, hydrated, hydrate, updateSettings, resetProgress } = useGameStore();

  useEffect(() => {
    if (!hydrated) {
      void hydrate();
    }
  }, [hydrate, hydrated]);

  return (
    <AppShell>
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <Badge variant="outline">Local device settings</Badge>
          <h1 className="mt-3 text-2xl font-semibold sm:text-3xl">Settings</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
            Everything here stays in this browser. There is no account, backend, or cloud sync in the MVP.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-3xl gap-4 px-4 py-6 sm:px-6">
        <Card>
          <CardHeader>
            <CardTitle>Experience</CardTitle>
            <CardDescription>Theme and editor behavior</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <label className="grid gap-2 text-sm">
              Theme
              <select
                className="rounded-md border border-border bg-background px-3 py-2"
                value={save.settings.theme}
                onChange={(event) =>
                  void updateSettings({ theme: event.target.value as "system" | "light" | "dark" })
                }
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>
            <label className="flex items-center justify-between gap-4 rounded-md border border-border p-3 text-sm">
              <span>
                <span className="block font-medium">Reduced motion</span>
                <span className="block text-muted-foreground">Keep motion subtle in interactive panels.</span>
              </span>
              <input
                type="checkbox"
                checked={save.settings.reducedMotion}
                onChange={(event) => void updateSettings({ reducedMotion: event.target.checked })}
              />
            </label>
            <label className="flex items-center justify-between gap-4 rounded-md border border-border p-3 text-sm">
              <span>
                <span className="block font-medium">SQL auto-run</span>
                <span className="block text-muted-foreground">Reserved for future timed practice modes.</span>
              </span>
              <input
                type="checkbox"
                checked={save.settings.sqlAutoRun}
                onChange={(event) => void updateSettings({ sqlAutoRun: event.target.checked })}
              />
            </label>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Save className="h-4 w-4" aria-hidden="true" />
              Changes save automatically to IndexedDB.
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Progress</CardTitle>
            <CardDescription>Reset local MVP state</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-muted-foreground">
              Completed {save.completedLevelIds.length} missions with {save.attempts.length} attempts.
            </div>
            <Button type="button" variant="destructive" onClick={() => void resetProgress()}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset Local Progress
            </Button>
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
