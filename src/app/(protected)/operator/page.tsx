"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ApiClientError, apiFetch } from "@/lib/api";
import type { UserProfile } from "@/types/auth";
import Link from "next/link";
import { useEffect, useState } from "react";

interface OperatorApplicationResponse {
  user: UserProfile;
}

interface OperatorDashboardResponse {
  user: UserProfile;
  access: { role: string; approvalStatus: string };
}

export default function OperatorPage() {
  const [application, setApplication] = useState<UserProfile | null>(null);
  const [dashboardUnlocked, setDashboardUnlocked] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const applicationData = await apiFetch<OperatorApplicationResponse>(
          "/operator/application",
        );
        if (!active) return;
        setApplication(applicationData.user);

        if (applicationData.user.approvalStatus === "approved") {
          await apiFetch<OperatorDashboardResponse>("/operator/dashboard");
          if (active) setDashboardUnlocked(true);
        }
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load operator status.",
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading operator status...</p>;
  }

  if (error || !application) {
    return (
      <div className="space-y-4">
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error ?? "Operator status unavailable."}
        </p>
        <Button variant="outline" render={<Link href="/dashboard" />}>
          Back to dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Doctor / Clinic area</h1>
        <p className="text-sm text-muted-foreground">
          Operator access is granted only after an administrator approves your
          application.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Application status</CardTitle>
          <CardDescription>
            Signed in as {application.name} ({application.email})
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Status:</span>
            <Badge
              variant={
                application.approvalStatus === "approved"
                  ? "default"
                  : application.approvalStatus === "rejected"
                    ? "destructive"
                    : "outline"
              }
              className="capitalize"
            >
              {application.approvalStatus}
            </Badge>
          </div>

          {application.approvalStatus === "pending" ? (
            <p className="text-sm">
              Your application is awaiting admin approval. You cannot access
              restricted operator features yet.
            </p>
          ) : null}

          {application.approvalStatus === "rejected" ? (
            <p className="text-sm text-destructive">
              Your application was rejected. Contact an administrator if you believe
              this was a mistake.
            </p>
          ) : null}

          {application.approvalStatus === "approved" && dashboardUnlocked ? (
            <div className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm">
              Operator dashboard access is enabled.
            </div>
          ) : null}

          <Button variant="outline" render={<Link href="/dashboard" />}>
            Back to dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
