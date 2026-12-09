"use client";

import { useOptimistic, useTransition } from "react";
import { Laptop, Monitor, ShieldX, Smartphone } from "lucide-react";

import { RemoveDialog } from "@/components/common/remove-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableMessage,
  TableRow,
} from "@/components/ui/table";
import { revokeDeviceAction } from "@/features/devices/server/devices";
import type { Device } from "@/types/device";

function formatDate(value?: string | null) {
  if (!value) return "Never";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";

  return `${new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date)} UTC`;
}

function DeviceIcon({ platform }: { platform: Device["platform"] }) {
  if (platform === "web") return <Monitor className="h-5 w-5" />;
  return <Smartphone className="h-5 w-5" />;
}

export function DevicesList({
  devices,
  currentAppInstanceId,
}: {
  devices: Device[];
  currentAppInstanceId?: string;
}) {
  const [optimistic, removeOptimistic] = useOptimistic(
    devices,
    (state, id: string) => state.filter((device) => device.id !== id)
  );
  const [pending, startTransition] = useTransition();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Laptop className="h-5 w-5" />
          Devices ({optimistic.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Device</TableHead>
                <TableHead>Environment</TableHead>
                <TableHead>Last active</TableHead>
                <TableHead>Registered</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {optimistic.length === 0 ? (
                <TableMessage colSpan={5} message="No active devices found." />
              ) : (
                optimistic.map((device) => {
                  const isCurrent =
                    device.appInstanceId === currentAppInstanceId;
                  const label =
                    device.model ||
                    (device.platform === "web" ? "Web browser" : "Mobile device");

                  return (
                    <TableRow key={device.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="rounded-md bg-muted p-2">
                            <DeviceIcon platform={device.platform} />
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{label}</span>
                              {isCurrent && <Badge>Current</Badge>}
                            </div>
                            <span
                              className="block max-w-48 truncate font-mono text-xs text-muted-foreground"
                              title={device.appInstanceId}
                            >
                              {device.appInstanceId}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <Badge variant="secondary" className="capitalize">
                            {device.platform}
                          </Badge>
                          <p className="text-xs text-muted-foreground">
                            {[device.osVersion, device.appVersion]
                              .filter(Boolean)
                              .join(" · ") || "No version details"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {[device.locale, device.timezone]
                              .filter(Boolean)
                              .join(" · ") || "No location details"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(device.lastSeenAt)}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {formatDate(device.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <RemoveDialog
                          title="Revoke device?"
                          description={`This will hide ${label} from active devices. Existing sessions are not ended by the backend.`}
                          confirmLabel="Revoke"
                          onConfirm={() =>
                            startTransition(async () => {
                              removeOptimistic(device.id);
                              await revokeDeviceAction(device.id);
                            })
                          }
                          trigger={
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={pending}
                              className="cursor-pointer text-destructive hover:text-destructive"
                            >
                              <ShieldX className="h-4 w-4" />
                              Revoke
                            </Button>
                          }
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
