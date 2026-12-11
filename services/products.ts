
import config from './config';



export async function getProductsByCategoryId(categoryId: number) {
  const res = await fetch(
    `${config.localapi}products/byCategoryId/${categoryId}`,
    {
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error("خطا در دریافت محصولات");
  }

  const result = await res.json();

  if (result.status !== 200) {
    throw new Error(result.message || "خطا در دریافت محصولات");
  }

  return result.data ?? [];
}
