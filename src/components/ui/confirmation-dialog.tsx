import { Button } from "./button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "./dialog";

export function ConfirmationDialog({
  open,
  message,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) onCancel();
      }}
    >
      <DialogContent
        role="alertdialog"
        className="max-w-sm p-4"
        style={{ fontSize: "var(--global-font-size, 14px)" }}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogTitle className="pr-8 text-[length:inherit]">Confirm</DialogTitle>
        <DialogDescription className="my-4 text-[length:inherit]">{message}</DialogDescription>
        <DialogFooter>
          <Button
            type="button"
            autoFocus
            variant="outline"
            className="text-[length:inherit]"
            onClick={onCancel}
          >
            Cancel
          </Button>
          <Button type="button" className="text-[length:inherit]" onClick={onConfirm}>
            OK
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
