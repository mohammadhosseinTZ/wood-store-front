import Products from "@/components/shares/Products";
import TitleWrapper from "@/components/shares/TitleWrapper";
import config from "@/services/config";

export default async function ProductsPage() {

    const res = await fetch(`${config.localapi}products/tops`);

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