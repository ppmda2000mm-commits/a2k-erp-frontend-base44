import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useState, type ComponentProps } from "react";

import { DialogLayerContext, useDialogLayer, useDialogStack } from "./dialog-layer";

import { cn } from "@/components/ui/utils";

function Dialog(props: ComponentProps<typeof DialogPrimitive.Root>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(props.defaultOpen ?? false);

  const open = props.open ?? uncontrolledOpen;

  const layer = useDialogStack(open && props.modal !== false);

  return (
    <DialogLayerContext.Provider value={layer}>
      <DialogPrimitive.Root
        {...props}
        open={open}
        onOpenChange={(value) => {
          if (props.open === undefined) {
            setUncontrolledOpen(value);
          }

          props.onOpenChange?.(value);
        }}
      />
    </DialogLayerContext.Provider>
  );
}

function DialogTrigger(props: ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger {...props} />;
}

function DialogPortal(props: ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal {...props} />;
}

function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close {...props} />;
}

function DialogOverlay({
  className,
  style,
  ...props
}: ComponentProps<typeof DialogPrimitive.Overlay>) {
  const layer = useDialogLayer();

  return (
    <DialogPrimitive.Overlay
      {...props}
      className={cn("fixed inset-0", "transition-colors duration-150", className)}
      style={{
        ...style,
        position: "fixed",
        inset: 0,
        zIndex: layer.zIndex,
        backgroundColor: layer.topmost ? "rgb(0 0 0 / 40%)" : "transparent",
      }}
    />
  );
}

function DialogContent({
  className,
  style,
  children,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content>) {
  const layer = useDialogLayer();

  return (
    <DialogPortal>
      <DialogOverlay />

      <DialogPrimitive.Content
        {...props}
        className={cn(
          "fixed top-1/2 left-1/2",
          "w-[calc(100%-2rem)] max-w-lg",
          "-translate-x-1/2 -translate-y-1/2",
          "overflow-hidden",
          "rounded-[5px]",
          "border-border border",
          "bg-card text-card-foreground",
          "shadow-2xl",
          className,
        )}
        style={{
          ...style,
          zIndex: layer.zIndex + 1,
        }}
      >
        {children}

        <DialogPrimitive.Close
          className={cn(
            "theme-3-focus",
            "absolute top-3 right-3",
            "inline-flex size-7",
            "items-center justify-center",
            "rounded-[4px]",
            "text-muted-foreground",
            "transition-colors",
            "hover:bg-accent",
            "hover:text-accent-foreground",
          )}
        >
          <X className="size-4" />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-col gap-1", className)} {...props} />;
}

function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex items-center justify-end gap-2", className)} {...props} />;
}

function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      className={cn("text-foreground text-base font-semibold", className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogClose,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
};
