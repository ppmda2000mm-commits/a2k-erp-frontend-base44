import { Rocket } from "lucide-react";

import { useAppMessage } from "@/app/use-app-message";
import { Button } from "@/components/ui/button";
import { hostOnlyNotice } from "@/purchase/supplier-maintenance/host-actions";

type AddToShortcutButtonProps = {
  /** Number of shortcuts currently saved. */
  count?: number;
  /** Optional override for the default host-only notice. */
  onClick?: () => void;
};

export function AddToShortcutButton({ count = 0, onClick }: AddToShortcutButtonProps) {
  const message = useAppMessage();
  const handleClick = onClick ?? (() => message.info(hostOnlyNotice("Add To Shortcut")));

  return (
    <div className="relative shrink-0">
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="bg-card/80"
        onClick={handleClick}
      >
        <Rocket />
        Add To Shortcut
      </Button>
      <span
        className="border-header-surface bg-slate-700 absolute -top-1.5 -right-1.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full border px-1 text-[10px] leading-none font-semibold text-white shadow-sm"
        aria-label={`${count} shortcuts saved`}
      >
        {count}
      </span>
    </div>
  );
}
