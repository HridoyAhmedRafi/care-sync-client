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
import type { ApprovalStatus, UserProfile } from "@/types/auth";
import { useEffect, useState } from "react";

type FilterStatus = ApprovalStatus | "all";

const FILTERS: FilterStatus[] = ["pending", "approved", "rejected", "all"];

export default function AdminPage() {
  const [status, setStatus] = useState<FilterStatus>("pending");
  const [reloadKey, setReloadKey] = useState(0);
  const [operators, setOperators] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ operators: UserProfile[] }>(`/admin/operators?status=${status}`)
      .then((data) => {
        if (!active) return;
        setOperators(data.operators);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiClientError
            ? err.message
            : "Unable to load operator applications.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [status, reloadKey]);

  const handleFilterChange = (filter: FilterStatus) => {
    setLoading(true);
    setError(null);
    setStatus(filter);
  };

  const handleDecision = async (
    id: string,
    decision: "approve" | "reject",
  ) => {
    setBusyId(id);
    setActionError(null);
    try {
      await apiFetch(`/admin/operators/${id}/${decision}`, { method: "PATCH" });
      setLoading(true);
      setReloadKey((value) => value + 1);
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Unable to update the application.",
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Doctor / Clinic approvals
        </h1>
        <p className="text-sm text-muted-foreground">
          Review operator applications and control access to operator features.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => (
          <Button
            key={filter}
            size="sm"
            variant={status === filter ? "default" : "outline"}
            onClick={() => handleFilterChange(filter)}
          >
            <span className="capitalize">{filter}</span>
          </Button>
        ))}
      </div>

      {actionError ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {actionError}
        </p>
      ) : null}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading applications...</p>
      ) : error ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : operators.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No applications</CardTitle>
            <CardDescription>
              There are no operator accounts with status &quot;{status}&quot;.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-4">
          {operators.map((operator) => (
            <Card key={operator.id}>
              <CardHeader>
                <CardTitle>{operator.name}</CardTitle>
                <CardDescription>{operator.email}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3 text-sm">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge
                    variant={
                      operator.approvalStatus === "approved"
                        ? "default"
                        : operator.approvalStatus === "rejected"
                          ? "destructive"
                          : "outline"
                    }
                    className="capitalize"
                  >
                    {operator.approvalStatus}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    disabled={
                      busyId === operator.id ||
                      operator.approvalStatus === "approved"
                    }
                    onClick={() => handleDecision(operator.id, "approve")}
                  >
                    {busyId === operator.id ? "Working..." : "Approve"}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={
                      busyId === operator.id ||
                      operator.approvalStatus === "rejected"
                    }
                    onClick={() => handleDecision(operator.id, "reject")}
                  >
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
