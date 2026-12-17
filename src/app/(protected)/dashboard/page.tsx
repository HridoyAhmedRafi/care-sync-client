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

export default function DashboardPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ user: UserProfile }>("/auth/me")
      .then((data) => {
        if (active) setProfile(data.user);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiClientError ? err.message : "Unable to load your profile.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading your profile...</p>;
  }

  if (error || !profile) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
      >
        {error ?? "Profile not available."}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Your CareSync account profile and access level.
        </p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Role and registration details assigned by the CareSync server.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Name</p>
            <p className="font-medium">{profile.name}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Email</p>
            <p className="font-medium">{profile.email}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">Role</p>
            <Badge variant="secondary" className="mt-1 capitalize">
              {profile.role}
            </Badge>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Account type
            </p>
            <p className="font-medium capitalize">
              {profile.accountType === "doctor" ? "Doctor / Clinic" : "Patient"}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Approval status
            </p>
            <Badge
              variant={
                profile.approvalStatus === "approved"
                  ? "default"
                  : profile.approvalStatus === "rejected"
                    ? "destructive"
                    : "outline"
              }
              className="mt-1 capitalize"
            >
              {profile.approvalStatus}
            </Badge>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-muted-foreground">
              Email verified
            </p>
            <p className="font-medium">{profile.emailVerified ? "Yes" : "No"}</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        {profile.role === "operator" ? (
          <Button render={<Link href="/operator" />}>Open operator area</Button>
        ) : null}
        {profile.role === "admin" ? (
          <Button render={<Link href="/admin" />}>Open admin approvals</Button>
        ) : null}
        {profile.role === "user" ? (
          <p className="text-sm text-muted-foreground">
            Patient account ready. Booking features arrive in a later phase.
          </p>
        ) : null}
      </div>
    </div>
  );
}
