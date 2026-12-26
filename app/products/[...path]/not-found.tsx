import Link from "next/link";
import { Icon } from "@/components/storefront/product-media";
export default function ProductNotFound() {
  return <main className="shell detail-error"><span className="brand-symbol">✳</span><h1>این محصول پیدا نشد</h1><p>ممکن است محصول حذف شده باشد یا آدرس آن تغییر کرده باشد.</p><Link href="/#collection" className="primary-button"><Icon name="arrow-back" size={18} />دیدن محصولات فروشگاه</Link></main>;
}
