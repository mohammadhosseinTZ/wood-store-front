import Products from "@/components/shares/Products";
import TitleWrapper from "@/components/shares/TitleWrapper";

export default async function ProductsPage() {

    const res = await fetch("http://127.0.0.1:8000/api/products/tops");

    const data = await res.json();

    const products = data.status === 200
        ? data.data
        : [];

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