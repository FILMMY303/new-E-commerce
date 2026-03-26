import React, { useEffect, useState } from "react";
import useEcomStore from "../../store/ecom-store";
import Slider from "rc-slider";
import "rc-slider/assets/index.css";
import { numberFormat } from "../../utils/number";
import { Search, RotateCcw } from "lucide-react";

const SearchCard = () => {
  const getProduct = useEcomStore((state) => state.getProduct);
  const actionSearchFilters = useEcomStore((state) => state.actionSearchFilters);
  const getCategory = useEcomStore((state) => state.getCategory);
  const categories = useEcomStore((state) => state.categories);

  const [text, setText] = useState("");
  const [categorySelected, setCategorySelected] = useState([]);
  const [price, setPrice] = useState([1, 1000000]);
  const [ok, setOk] = useState(false);

  useEffect(() => {
    getCategory();
  }, []);

  useEffect(() => {
    const delay = setTimeout(() => {
      if (text) {
        actionSearchFilters({ query: text });
      } else {
        getProduct();
      }
    }, 300);
    return () => clearTimeout(delay);
  }, [text]);

  const handleCheck = (e) => {
    const inCheck = e.target.value;
    const inState = [...categorySelected];
    const findCheck = inState.indexOf(inCheck);
    if (findCheck === -1) {
      inState.push(inCheck);
    } else {
      inState.splice(findCheck, 1);
    }
    setCategorySelected(inState);
    if (inState.length > 0) {
      actionSearchFilters({ category: inState });
    } else {
      getProduct();
    }
  };

  useEffect(() => {
    actionSearchFilters({ price });
  }, [ok]);

  const handlePrice = (value) => {
    setPrice(value);
    setTimeout(() => setOk(!ok), 300);
  };

  const handleReset = () => {
    setText("");
    setCategorySelected([]);
    setPrice([1, 1000000]);
    getProduct();
  };

  return (
    <div className="space-y-5">

      {/* Search input */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">ค้นหา</label>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            type="text"
            placeholder="ชื่อสินค้า..."
            className="input-field pl-9"
          />
        </div>
      </div>

      <hr className="border-slate-100" />

      {/* Category */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">หมวดหมู่</label>
        <div className="space-y-2">
          {categories.map((item, index) => (
            <label key={index} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                onChange={handleCheck}
                value={item.id}
                type="checkbox"
                checked={categorySelected.includes(String(item.id))}
                className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="text-sm text-slate-700 group-hover:text-primary-600 transition-colors">{item.name}</span>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-slate-100" />

      {/* Price Range */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">ช่วงราคา</label>
        <div className="flex justify-between text-xs text-slate-500 mb-3">
          <span className="font-medium text-primary-600">{numberFormat(price[0])}</span>
          <span className="font-medium text-primary-600">{numberFormat(price[1])}</span>
        </div>
        <Slider
          onChange={handlePrice}
          range
          min={1}
          max={1000000}
          value={price}
          styles={{
            track: { backgroundColor: "#6366f1" },
            handle: { borderColor: "#6366f1", backgroundColor: "#fff" },
            rail: { backgroundColor: "#e2e8f0" },
          }}
        />
      </div>

      <hr className="border-slate-100" />

      {/* Reset */}
      <button
        onClick={handleReset}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <RotateCcw size={13} />
        รีเซ็ตตัวกรอง
      </button>
    </div>
  );
};

export default SearchCard;
