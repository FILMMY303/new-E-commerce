import { ShoppingCart, Eye } from "lucide-react";
import useEcomStore from "../../store/ecom-store";
import { numberFormat } from "../../utils/number";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const ProductCard = ({ item }) => {
  const actionAddtoCart = useEcomStore((state) => state.actionAddtoCart);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group card overflow-hidden w-48 flex flex-col hover:shadow-card-hover transition-shadow duration-300"
    >
      {/* Image */}
      <Link to={`/product/${item.id}`} className="relative block overflow-hidden bg-slate-100">
        {item.images && item.images.length > 0 ? (
          <img
            src={item.images[0].url}
            className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
            alt={item.title}
          />
        ) : (
          <div className="w-full h-36 flex items-center justify-center text-slate-400 text-xs">
            No Image
          </div>
        )}
        <div className="absolute inset-0 bg-primary-900/0 group-hover:bg-primary-900/10 transition-colors duration-300 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/90 rounded-full p-2 shadow">
            <Eye size={14} className="text-primary-600" />
          </span>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-3 gap-2">
        <Link to={`/product/${item.id}`}>
          <p className="text-sm font-semibold text-slate-800 truncate leading-tight hover:text-primary-600 transition-colors">
            {item.title}
          </p>
        </Link>
        <p className="text-xs text-slate-400 truncate flex-1">{item.description}</p>

        <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-100">
          <span className="text-sm font-bold text-primary-600">{numberFormat(item.price)}</span>
          <button
            onClick={() => actionAddtoCart(item)}
            className="flex items-center justify-center h-8 w-8 rounded-xl bg-primary-600 text-white shadow hover:bg-primary-700 active:scale-95 transition-all"
          >
            <ShoppingCart size={14} />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
