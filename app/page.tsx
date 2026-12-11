
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import HeroPage from "@/components/layout/Hero";
import Articles from "@/features/index/Articles";
import Banner from "@/features/index/Banner";
import Cards from "@/features/index/Cards";
import FeaturedCategories from "@/features/index/FeaturedCategories";
import ListPrices from "@/features/index/ListPrices";
import ProductsPage from "@/features/index/Products";

export default function HomePage() {

  return (
    <>

      <Header />
      <HeroPage />

      <div className="container" id="today-price">
        <Cards />
        <ListPrices />
      </div>
      <FeaturedCategories bgVisible={true} />
      <div className="container" id="products">
        <ProductsPage />
      </div>
      <Banner />
      <div className="container" id="articles">
        <Articles />
      </div>
      <Footer />
    </>
  )
}
