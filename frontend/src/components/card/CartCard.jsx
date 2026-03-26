import React from "react";
import { Trash2, Minus, Plus, ShoppingCart } from "lucide-react";
import useEcomStore from "../../store/ecom-store";
import { Link } from "react-router-dom";
import { numberFormat } from "../../utils/number";

const CartCard = () => {
  const carts = useEcomStore((state) => state.carts);
  const actionUpdateQuantity = useEcomStore((state) => state.actionUpdateQuantity);
  const actionRemoveProduct = useEcomStore((state) => state.actionRemoveProduct);
  const getTotalPrice = useEcomStore((state) => state.getTotalPrice);

  if (carts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-slate-400">
        <ShoppingCart size={40} strokeWidth={1} className="mb-2" />
        <p className="text-sm">ตะกร้าว่างเปล่า</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {carts.map((item, index) => (
        <div key={index} className="card p-3 space-y-2">
          <div className="flex gap-2.5">
            {item.images && item.images.length > 0 ? (
              <img className="w-14 h-14 rounded-lg object-cover flex-shrink-0" src={item.images[0].url} alt={item.title} />
            ) : (
              <div className="w-14 h-14 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 text-xs flex-shrink-0">
                No Img
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-800 truncate">{item.title}</p>
              <p className="text-xs text-primary-600 font-medium">{numberFormat(item.price)}</p>
            </div>
            <button
              onClick={() => actionRemoveProduct(item.id)}
              className="text-slate-300 hover:text-red-500 transition-colors p-1 flex-shrink-0"
            >
              <Trash2 size={14} />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center rounded-lg border border-slate-200 overflow-hidden">
              <button
                onClick={() => actionUpdateQuantity(item.id, item.count - 1)}
                className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
              >
                <Minus size={12} />
              </button>
              <span className="px-3 text-sm font-semibold text-slate-700">{item.count}</span>
              <button
                onClick={() => actionUpdateQuantity(item.id, item.count + 1)}
                className="px-2 py-1 bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors"
              >
                <Plus size={12} />
              </button>
            </div>
            <span className="text-sm font-bold text-slate-800">{numberFormat(item.price * item.count)}</span>
          </div>
        </div>
      ))}

      {/* Total */}
      <div className="rounded-xl bg-primary-50 p-3 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-slate-600">รวมทั้งหมด</span>
          <span className="font-bold text-primary-700">{numberFormat(getTotalPrice())}</span>
        </div>
      </div>

      <Link to="/cart">
        <button className="btn-primary w-full justify-center mt-1">
          ดำเนินการชำระเงิน
        </button>
      </Link>
    </div>
  );
};

export default CartCard;
