import Link from "next/link";
import { ContentFrame } from "@/features/content/content-frame";

export default function NotFound() {
  return <ContentFrame>
    <div className="content-state"><h1>صفحه پیدا نشد</h1>
      <p>ممکن است آدرس صفحه تغییر کرده یا صفحه از دسترس خارج شده باشد.</p>
      <Link href="/" className="primary-button">بازگشت به فروشگاه</Link>
    </div>
  </ContentFrame>;
}
