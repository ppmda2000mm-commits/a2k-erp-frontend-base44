import {
  PageModal as Dialog,
  PageModalContent as DialogContent,
} from "@/features/common/page-modal/page-modal";
import { useEffect, useState } from "react";

import { CheckCircle2, LogOut, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import { DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { useAddShortcutMutation } from "../shortcut-api";
import type { AddShortcutRequest } from "../shortcut.types";
import type { CSSProperties } from "react";

export type AddShortcutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  description: string;
  siteLink: string;
  saveBlockedReason?: string;
  controller: string;

  reportId?: number | null;
  screenId?: number | null;
  trnType?: string | null;
  reportName?: string | null;
  module?: string | null;
  group?: string | null;
  // Adapt page-specific endpoints/payloads without changing the shared dialog.
  onSave?: (request: AddShortcutRequest) => Promise<{ success: boolean; message?: string }>;
  contentStyle?: CSSProperties;
};

type ApiMutationError = {
  status?: number | string;

  data?: {
    message?: string;
  };
};

export function AddShortcutDialog(props: AddShortcutDialogProps) {
  return props.open ? <AddShortcutSession key={props.description} {...props} /> : null;
}

function AddShortcutSession({
  open,
  onOpenChange,
  description,
  siteLink,
  saveBlockedReason,
  controller,
  reportId = null,
  screenId = null,
  trnType = null,
  reportName = null,
  module = null,
  group = null,
  onSave,
  contentStyle,
}: AddShortcutDialogProps) {
  const [shortcutDescription, setShortcutDescription] = useState(description);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [addShortcut, { isLoading: mutationLoading }] = useAddShortcutMutation();
  const [saving, setSaving] = useState(false);
  const isLoading = saving || mutationLoading;

  const handleSave = async () => {
    if (isLoading || successMessage || saveBlockedReason) return;
    const value = shortcutDescription.trim();

    if (!value) {
      setErrorMessage("Short Cut Description is required.");

      return;
    }

    setErrorMessage(null);
    setSuccessMessage(null);
    setSaving(true);

    try {
      const request: AddShortcutRequest = {
        description: value,
        controller,
        reportId,
        screenId,
        trnType,
        reportName,
        module,
        group,
      };
      const response = await (onSave ? onSave(request) : addShortcut(request).unwrap());
      if (!response.success) {
        setErrorMessage(response.message || "Unable to add shortcut.");
        return;
      }

      setSuccessMessage(response.message || "Shortcut added successfully.");
    } catch (error) {
      const apiError = error as ApiMutationError;

      setErrorMessage(apiError.data?.message ?? "Unable to add shortcut.");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!open || !successMessage) return;
    const timer = window.setTimeout(() => onOpenChange(false), 1200);
    return () => window.clearTimeout(timer);
  }, [open, successMessage, onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        style={contentStyle}
        aria-describedby={undefined}
        className="w-[min(94vw,600px)] max-w-[600px] p-0"
      >
        {/* Header */}
        <DialogHeader className="border-primary/80 bg-primary text-primary-foreground border-b px-4 py-3 pr-12">
          <DialogTitle className="text-primary-foreground font-medium">Add To ShortCut</DialogTitle>
        </DialogHeader>

        {/* Form */}
        <div className="min-h-[180px] px-5 py-5">
          <div className="grid grid-cols-[150px_minmax(0,1fr)] items-center gap-x-4 gap-y-3">
            <Label htmlFor="shortcut-description" className="text-foreground font-semibold">
              Short Cut Description
            </Label>

            <Input
              id="shortcut-description"
              value={shortcutDescription}
              maxLength={50}
              autoFocus
              disabled={isLoading || Boolean(successMessage)}
              className="bg-background h-9"
              onChange={(event) => {
                setShortcutDescription(event.target.value);

                if (errorMessage) {
                  setErrorMessage(null);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !isLoading && !successMessage) {
                  event.preventDefault();

                  void handleSave();
                }
              }}
            />

            <Label htmlFor="shortcut-site-link" className="text-foreground font-semibold">
              Site Link
            </Label>

            <Input
              id="shortcut-site-link"
              value={siteLink}
              readOnly
              tabIndex={-1}
              className="bg-muted text-muted-foreground h-9 cursor-default"
            />
          </div>

          {saveBlockedReason && (
            <p className="text-destructive mt-3" role="alert">
              {saveBlockedReason}
            </p>
          )}
          {errorMessage && (
            <div className="text-destructive mt-3 ml-[166px]" role="alert">
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              className="text-primary mt-3 ml-[166px] flex items-center gap-1.5 font-medium"
              role="status"
            >
              <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />

              <span>{successMessage}</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <DialogFooter className="border-border bg-muted/20 border-t px-4 py-3">
          <Button
            type="button"
            size="sm"

            disabled={
              isLoading ||
              Boolean(successMessage) ||
              !!saveBlockedReason ||
              !shortcutDescription.trim()
            }
            onClick={() => void handleSave()}
          >
            {successMessage ? <CheckCircle2 className="size-3.5" /> : <Save className="size-3.5" />}

            {isLoading ? "Saving..." : successMessage ? "Saved" : "Save"}
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"

            disabled={isLoading}
            onClick={() => onOpenChange(false)}
          >
            <LogOut className="size-3.5" />
            Exit
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
