"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AlertTriangle, Loader2 } from "lucide-react";
import { type Role, roleApi } from "@/lib/api";
// import { useToast } from "@/hooks/use-toast"

interface DeleteRoleDialogProps {
  role: Role | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted: (roleUuid: string) => void;
}

export function DeleteRoleDialog({
  role,
  open,
  onOpenChange,
  onDeleted,
}: DeleteRoleDialogProps) {
  const [loading, setLoading] = useState(false);
  // const { toast } = useToast()

  const handleDelete = async () => {
    if (!role) return;

    try {
      setLoading(true);
      await roleApi.deleteRole(role.uuid);

      // toast({
      //   title: "Success",
      //   description: `Role "${role.name}" has been deleted successfully.`,
      // })

      onDeleted(role.uuid);
      onOpenChange(false);
    } catch (err) {
      // toast({
      //   title: "Error",
      //   description: "Failed to delete role. Please try again.",
      //   variant: "destructive",
      // })
    } finally {
      setLoading(false);
    }
  };

  if (!role) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-destructive" />
            Delete Role
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete the role{" "}
            <strong>"{role.name}"</strong>?
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
              <div className="space-y-2">
                <p className="text-sm font-medium text-destructive">
                  This action cannot be undone
                </p>
                <div className="text-sm text-muted-foreground space-y-1">
                  <p>• The role will be permanently removed from the system</p>
                  <p>
                    • Users with this role may lose access to certain features
                  </p>
                  {role.permissions && role.permissions.length > 0 && (
                    <p>
                      • All {role.permissions.length} permission(s) will be
                      unassigned
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete Role"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
