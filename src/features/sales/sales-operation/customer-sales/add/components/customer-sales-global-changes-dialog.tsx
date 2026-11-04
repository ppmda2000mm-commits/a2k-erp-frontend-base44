import {
  PageModal as Dialog,
  PageModalContent as DialogContent,
  PageModalSelectContent as SelectContent,
} from "@/features/common/page-modal/page-modal";
import { useId, useState, type CSSProperties } from "react";
import { Check, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function CustomerSalesGlobalChangesDialog({
  open,
  onOpenChange,
  contentStyle,
  taxOptions = [],
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contentStyle?: CSSProperties;
  taxOptions?: { id: string; text: string }[];
}) {
  const id = useId();
  const [discountAmount, setDiscountAmount] = useState("0.00000000");
  const [discountLevels, setDiscountLevels] = useState(["0.00000000", "0.00000000", "0.00000000"]);
  const [gstType, setGstType] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        style={contentStyle}
        className="flex max-h-[90dvh] w-[min(94vw,600px)] max-w-[600px] flex-col p-0"
      >
        <DialogHeader className="border-primary/80 bg-primary text-primary-foreground shrink-0 border-b px-4 py-3 pr-12">
          <DialogTitle className="text-primary-foreground font-medium">Global Changes</DialogTitle>
        </DialogHeader>
        <DialogDescription className="sr-only">
          Prepare discount and tax changes. Apply and Confirm are unavailable until integration.
        </DialogDescription>
        <div className="min-h-0 overflow-y-auto px-4 py-4">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-4 gap-y-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
            <Label htmlFor={`${id}-amount`} className="font-semibold">
              Global Discount Amount
            </Label>
            <Input
              id={`${id}-amount`}
              inputMode="decimal"
              value={discountAmount}
              onChange={(event) => setDiscountAmount(event.target.value)}
              className="h-8 text-right"
            />
            <Button
              type="button"
              size="sm"
              disabled
              className="col-start-2 justify-self-end sm:col-start-auto"
            >
              Apply
            </Button>
            <p className="col-span-full mt-5 mb-0 font-semibold">Percentage Discount</p>
            {discountLevels.map((value, index) => (
              <div key={index} className="col-span-full grid grid-cols-subgrid items-center">
                <Label htmlFor={`${id}-level-${index}`} className="font-semibold">
                  Discount Level {index + 1}
                </Label>
                <div className="relative sm:col-span-2">
                  <Input
                    id={`${id}-level-${index}`}
                    inputMode="decimal"
                    value={value}
                    onChange={(event) =>
                      setDiscountLevels((previous) =>
                        previous.map((level, i) => (i === index ? event.target.value : level)),
                      )
                    }
                    className="h-8 pr-5 text-right"
                  />
                  <span
                    aria-hidden="true"
                    className="text-muted-foreground pointer-events-none absolute top-1/2 right-2 -translate-y-1/2"
                  >
                    %
                  </span>
                </div>
              </div>
            ))}
            <Label htmlFor={`${id}-gst`} className="font-semibold">
              Global Tax Change
            </Label>
            <Select value={gstType} onValueChange={setGstType}>
              <SelectTrigger id={`${id}-gst`} className="h-8 min-w-0">
                <SelectValue placeholder="Please Select GST Type" />
              </SelectTrigger>
              <SelectContent>
                {taxOptions.map((option) => (
                  <SelectItem key={option.id} value={option.id} optionText={option.text} />
                ))}
                {!taxOptions.length && (
                  <div className="text-muted-foreground px-2 py-2">No GST types available.</div>
                )}
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              disabled
              className="col-start-2 justify-self-end sm:col-start-auto"
            >
              Apply
            </Button>
          </div>
        </div>
        <DialogFooter className="border-border bg-muted/20 shrink-0 border-t px-4 py-3">
          <Button type="button" size="sm" disabled>
            <Check aria-hidden="true" />
            Confirm
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={() => onOpenChange(false)}>
            <LogOut aria-hidden="true" />
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
