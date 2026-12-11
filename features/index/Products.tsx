import Products from "@/components/shares/Products";
import TitleWrapper from "@/components/shares/TitleWrapper";
import { getTopProducts } from "@/services/api/product";

export default async function ProductsPage() {

    const products = await getTopProducts() || []

    return (
        <main>
            <div className={`container tagsContainer `}>
                <div >
                    <TitleWrapper title={"محصولات"} link="/" />
                </div>
                <Products products={products} />
            </div>
        </main>
    );
}