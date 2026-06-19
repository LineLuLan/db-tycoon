import Link from "next/link";
import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Offline",
};

export default function OfflinePage() {
  return (
    <AppShell>
      <section className="mx-auto grid min-h-[70vh] max-w-2xl place-items-center px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <h1 className="flex items-center gap-2 text-base font-semibold">
              <WifiOff className="h-5 w-5 text-primary" aria-hidden="true" />
              Offline Console
              </h1>
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm text-muted-foreground">
            <p>
              DB Tycoon is offline-ready after the first successful load. Reopen cached missions from the dashboard or reconnect to refresh the app shell.
            </p>
            <Button asChild>
              <Link href="/">Open Dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
