import React, { useEffect } from "react";
import ProductCard from "../components/card/ProductCard";
import useEcomStore from "../store/ecom-store";
import SearchCard from "../components/card/SearchCard";
import CartCard from "../components/card/CartCard";
import { SlidersHorizontal, ShoppingCart } from "lucide-react";

const Shop = () => {
  const getProduct = useEcomStore((state) => state.getProduct);
  const products = useEcomStore((state) => state.products);

  useEffect(() => {
    getProduct();
  }, []);

  return (
    <div className="mx-auto max-w-7xl flex gap-0 min-h-screen">

      {/* Filter Sidebar */}
      <aside className="w-64 flex-shrink-0 border-r border-slate-200 bg-white p-5 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        <div className="flex items-center gap-2 mb-5">
          <SlidersHorizontal size={16} className="text-primary-600" />
          <h2 className="font-bold text-slate-800">ตัวกรองสินค้า</h2>
        </div>
        <SearchCard />
      </aside>

      {/* Product Grid */}
      <main className="flex-1 p-5 overflow-y-auto">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">สินค้าทั้งหมด</h1>
            <p className="text-sm text-slate-400">{products.length} รายการ</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          {products.map((item, index) => (
            <ProductCard key={index} item={item} />
          ))}
        </div>
        {products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <ShoppingCart size={48} strokeWidth={1} className="mb-3" />
            <p className="font-medium">ไม่พบสินค้า</p>
          </div>
        )}
      </main>

      {/* Cart Sidebar */}
      <aside className="w-72 flex-shrink-0 border-l border-slate-200 bg-white p-5 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto">
        <div className="flex items-center gap-2 mb-5">
          <ShoppingCart size={16} className="text-primary-600" />
          <h2 className="font-bold text-slate-800">ตะกร้าสินค้า</h2>
        </div>
        <CartCard />
      </aside>

    </div>
  );
};

export default Shop;
