import Products from "@/components/shares/Products";

export default async function ProductsPage() {

    const res = await fetch("http://127.0.0.1:8000/api/products/tops");

    const data = await res.json();
    let products = []

    if (data.status == 200) {
        products = data.data
    }

    return (
        <main>
            <Products products={products} />
        </main>
    );
}