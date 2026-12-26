import type { ReactNode } from "react";
import { ContentFrame } from "@/features/content/content-frame";

export default function OrderLayout({ children }: { children: ReactNode }) {
  return <ContentFrame>{children}</ContentFrame>;
}
