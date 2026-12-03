"use client";

import * as React from "react";
import { RefreshCw } from "lucide-react";

import { refreshWrappedData } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";

/** Server action button: drops the cached analytics and refetches. */
export function RefreshButton() {
  const [pending, startTransition] = React.useTransition();

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      loading={pending}
      onClick={() => startTransition(() => refreshWrappedData())}
    >
      {!pending ? <RefreshCw className="size-3.5" aria-hidden="true" /> : null}
      Refresh data
    </Button>
  );
}
