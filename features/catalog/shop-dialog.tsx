"use client";

import { X, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function ShopDialogContent({ title, description, icon: ToolIcon, wide, showCloseButton = true, children, footer }: {
  title: string;
  description: string;
  icon: LucideIcon;
  wide?: boolean;
  showCloseButton?: boolean;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return <DialogContent dir="rtl" className={`shop-dialog${wide ? " shop-wide-dialog" : ""}`} showCloseButton={false}>
    <DialogHeader className="shop-dialog-header">
      <span className="shop-dialog-symbol" aria-hidden="true"><ToolIcon /></span>
      <div>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </div>
      {showCloseButton && <DialogClose asChild>
        <Button type="button" className="shop-dialog-close" variant="ghost" size="icon" aria-label="بستن"><X /></Button>
      </DialogClose>}
    </DialogHeader>
    <div className="shop-dialog-body">{children}</div>
    {footer && <div className="shop-dialog-footer">{footer}</div>}
  </DialogContent>;
}
