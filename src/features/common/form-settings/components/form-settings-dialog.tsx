import { ResizableTable, ResizableTableHead } from "@/components/ui/resizable-table";
import {
  PageModal as Dialog,
  PageModalContent as DialogContent,
  PageModalSelectContent as SelectContent,
} from "@/features/common/page-modal/page-modal";
import { useEffect, useId, useState, type CSSProperties } from "react";
import { CheckCircle2, LogOut, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGetFormSettingsQuery, useSaveFormSettingsMutation } from "../form-settings-api";
import type {
  FormSetting,
  FormSettingItemRequest,
  FormSettingSaveRequest,
} from "../form-settings.types";
import type { ApiResponse } from "@/services/common/base-api";

type UserOption = { id: string; text: string };
export type FormSettingsDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  controllerName: string;
  currentUser?: UserOption;
  copyToUserOptions?: UserOption[];
  useSettingsQuery?: (
    controllerName: string,
    options: { refetchOnMountOrArgChange: boolean },
  ) => {
    isFetching: boolean;
    isLoading: boolean;
    isSuccess: boolean;
    data?: ApiResponse<FormSetting[]>;
    error?: unknown;
    refetch: () => unknown;
  };
  onSave?: (request: FormSettingSaveRequest) => Promise<{ success: boolean; message?: string }>;
  contentStyle?: CSSProperties;
};

const salesOrderLabels: Record<string, string> = {
  Project: "Project",
  Department: "Department",
  Section: "Section",
  NegativeStockCheckButton: "Negative Stock Check Button",
  GSTType: "GST Type",
  MemoBtn: "Memo Btn",
  WarrantyBtn: "Warranty Btn",
};

function errorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    if ("data" in error) {
      const data = error.data;
      if (typeof data === "string" && data) return data;
      if (data && typeof data === "object" && "message" in data && typeof data.message === "string")
        return data.message || fallback;
    }
    if ("message" in error && typeof error.message === "string") return error.message || fallback;
  }
  return fallback;
}

export function FormSettingsDialog(props: FormSettingsDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      <DialogContent
        style={props.contentStyle}
        aria-describedby={undefined}
        className="flex max-h-[90dvh] w-[min(94vw,600px)] max-w-[600px] flex-col p-0"
      >
        <DialogHeader className="border-primary/80 bg-primary text-primary-foreground shrink-0 border-b px-4 py-3 pr-12">
          <DialogTitle className="text-primary-foreground font-medium">Form Settings</DialogTitle>
        </DialogHeader>
        {props.open && <FormSettingsSession key={props.controllerName} {...props} />}
      </DialogContent>
    </Dialog>
  );
}

function FormSettingsSession(props: FormSettingsDialogProps) {
  const useSettingsQuery = props.useSettingsQuery ?? useGetFormSettingsQuery;
  const query = useSettingsQuery(props.controllerName, { refetchOnMountOrArgChange: true });
  // Mount a draft only after the opening fetch finishes. Later refetches must not replace edits.
  const [initialSettings, setInitialSettings] = useState<FormSetting[] | null>(null);
  if (
    initialSettings === null &&
    !query.isFetching &&
    query.isSuccess &&
    query.data?.success &&
    query.data.data
  ) {
    setInitialSettings(query.data.data);
  }

  if (initialSettings !== null)
    return <FormSettingsEditor {...props} initialSettings={initialSettings} />;

  const loading = query.isFetching || query.isLoading;
  return (
    <>
      <div className="overflow-y-auto px-4 py-5" role={loading ? "status" : "alert"}>
        {loading
          ? "Loading form settings..."
          : errorMessage(query.error, query.data?.message || "Unable to load form settings.")}
        {!loading && (
          <Button
            type="button"
            variant="outline"
            className="ml-2"
            onClick={() => void query.refetch()}
          >
            Retry
          </Button>
        )}
      </div>
      <DialogFooter className="border-t px-4 py-3">
        <Button type="button" variant="secondary" onClick={() => props.onOpenChange(false)}>
          Exit
        </Button>
      </DialogFooter>
    </>
  );
}

function FormSettingsEditor({
  controllerName,
  onOpenChange,
  currentUser,
  copyToUserOptions = [],
  initialSettings,
  onSave,
}: FormSettingsDialogProps & { initialSettings: FormSetting[] }) {
  const id = useId();
  const [settings, setSettings] = useState<FormSettingItemRequest[]>(() =>
    [...initialSettings]
      .sort((a, b) => a.sequence - b.sequence)
      .map(({ fieldName, defaultValue, display, sequence }) => ({
        fieldName,
        defaultValue,
        display,
        sequence,
      })),
  );
  const [copyToUser, setCopyToUser] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [save, { isLoading: mutationLoading }] = useSaveFormSettingsMutation();
  const [saving, setSaving] = useState(false);
  const isLoading = saving || mutationLoading;
  const availableUsers = copyToUserOptions.filter((user) => user.id !== currentUser?.id);
  const busy = isLoading || Boolean(success);

  useEffect(() => {
    if (!success) return;
    const timeout = window.setTimeout(() => onOpenChange(false), 1200);
    return () => window.clearTimeout(timeout);
  }, [success, onOpenChange]);

  const update = (index: number, change: Partial<FormSettingItemRequest>) => {
    setSettings((rows) =>
      rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...change } : row)),
    );
    setError(null);
  };
  const handleSave = async () => {
    if (busy) return;
    setError(null);
    setSaving(true);
    try {
      const request = {
        controllerName,
        copyToUser: copyToUser === currentUser?.id ? null : copyToUser,
        settings,
      };
      const response = await (onSave ? onSave(request) : save(request).unwrap());
      if (!response.success) {
        setError(response.message || "Unable to save form settings.");
        return;
      }
      setSuccess(response.message || "Form settings saved successfully.");
    } catch (error) {
      setError(errorMessage(error, "Unable to save form settings."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="bg-background min-h-0 overflow-y-auto px-4 py-3">
        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-[110px_minmax(0,1fr)]">
          <Label htmlFor={`${id}-user`}>User</Label>
          <Input
            id={`${id}-user`}
            value={currentUser?.text ?? ""}
            placeholder="Current user unavailable"
            readOnly
            className="bg-muted h-8"
          />
          <Label htmlFor={`${id}-copy`}>Copy to User</Label>
          <Select
            value={copyToUser ?? ""}
            onValueChange={setCopyToUser}
            disabled={busy || !availableUsers.length}
          >
            <SelectTrigger id={`${id}-copy`} className="h-8 min-w-0">
              <SelectValue placeholder="Select User" />
            </SelectTrigger>
            <SelectContent className="z-[52]">
              {availableUsers.map((user) => (
                <SelectItem key={user.id} value={user.id} optionText={user.text} />
              ))}
            </SelectContent>
          </Select>
          {copyToUser && (
            <Button
              type="button"
              variant="ghost"
              className="sm:col-start-2"
              disabled={busy}
              onClick={() => setCopyToUser(null)}
            >
              Clear selection
            </Button>
          )}
        </div>
        <hr className="border-border my-3" />
        <ResizableTable className="w-full table-fixed border-collapse">
          <thead className="bg-table-header text-left">
            <tr>
              <ResizableTableHead className="w-[42%] p-2 font-medium">
                Field Name
              </ResizableTableHead>
              <ResizableTableHead className="p-2 font-medium">Default Value</ResizableTableHead>
              <ResizableTableHead className="w-20 p-2 text-center font-medium">
                Display
              </ResizableTableHead>
            </tr>
          </thead>
          <tbody className="divide-border divide-y">
            {settings.map((setting, index) => {
              const label =
                controllerName === "A21OPOrder"
                  ? (salesOrderLabels[setting.fieldName] ?? setting.fieldName)
                  : setting.fieldName;
              return (
                <tr key={`${setting.fieldName}-${index}`}>
                  <td className="p-2 break-words">
                    <label htmlFor={`${id}-value-${index}`}>{label}</label>
                  </td>
                  <td className="p-2">
                    <Input
                      id={`${id}-value-${index}`}
                      value={setting.defaultValue ?? ""}
                      disabled={busy}
                      className="h-8 min-w-0 px-2"
                      onChange={(event) => update(index, { defaultValue: event.target.value })}
                    />
                  </td>
                  <td className="p-2 text-center">
                    <input
                      type="checkbox"
                      aria-label={`Display ${label}`}
                      checked={setting.display}
                      disabled={busy}
                      className="theme-3-focus accent-primary size-4"
                      onChange={(event) => update(index, { display: event.target.checked })}
                    />
                  </td>
                </tr>
              );
            })}
            {!settings.length && (
              <tr>
                <td colSpan={3} className="text-muted-foreground p-3 text-center">
                  No form settings available.
                </td>
              </tr>
            )}
          </tbody>
        </ResizableTable>
        {error && (
          <div role="alert" className="text-destructive mt-3">
            {error}
          </div>
        )}
        {success && (
          <div role="status" className="text-primary mt-3 flex items-center gap-2">
            <CheckCircle2 className="size-4" />
            {success}
          </div>
        )}
      </div>
      <DialogFooter className="border-border bg-muted/20 shrink-0 border-t px-4 py-3">
        <Button
          type="button"
          size="sm"
          disabled={busy || !settings.length}
          onClick={() => void handleSave()}
        >
          <Save className="size-4" />
          {isLoading ? "Saving..." : success ? "Saved" : "Save"}
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={() => onOpenChange(false)}>
          <LogOut className="size-4" />
          Exit
        </Button>
      </DialogFooter>
    </>
  );
}
