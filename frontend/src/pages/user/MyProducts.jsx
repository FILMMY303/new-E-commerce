import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import useEcomStore from "../../store/ecom-store";
import Uploadfile from "../../components/admin/Uploadfile";
import {
  createUserProduct,
  listMyProducts,
  deleteMyProduct,
  uploadUserProductImage,
  removeUserProductImage,
} from "../../api/user";
import { numberFormat } from "../../utils/number";
import { dateFormat } from "../../utils/dateformat";

const initialState = {
  title: "",
  description: "",
  price: "",
  quantity: "",
  categoryId: "",
  images: [],
};

const MyProducts = () => {
  const token = useEcomStore((state) => state.token);
  const getCategory = useEcomStore((state) => state.getCategory);
  const categories = useEcomStore((state) => state.categories);

  const [form, setForm] = useState(initialState);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  // Load category options and current user's products on first render.
  useEffect(() => {
    getCategory();
    fetchMyProducts();
  }, []);

  const fetchMyProducts = async () => {
    try {
      const res = await listMyProducts(token);
      setProducts(res.data.products || []);
    } catch (err) {
      console.log(err);
      toast.error("โหลดสินค้าของคุณไม่สำเร็จ");
    }
  };

  const handleOnChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Guard against empty required fields before calling create API.
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description || !form.price || !form.quantity || !form.categoryId) {
      toast.warning("กรอกข้อมูลสินค้าให้ครบ");
      return;
    }

    try {
      setLoading(true);
      const res = await createUserProduct(token, form);
      toast.success(`เพิ่มสินค้า ${res.data.product.title} สำเร็จ`);
      setForm(initialState);
      await fetchMyProducts();
    } catch (err) {
      console.log(err);
      toast.error(err?.response?.data?.message || "เพิ่มสินค้าไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("ต้องการลบสินค้านี้หรือไม่")) {
      return;
    }

    try {
      await deleteMyProduct(token, id);
      toast.success("ลบสินค้าเรียบร้อยแล้ว");
      await fetchMyProducts();
    } catch (err) {
      console.log(err);
      toast.error(err?.response?.data?.message || "ลบสินค้าไม่สำเร็จ");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 py-6">
      <div className="rounded-2xl bg-white p-6 shadow-md">
        <h1 className="text-2xl font-bold text-slate-900">สินค้าของฉัน</h1>
        <p className="mt-1 text-sm text-slate-600">เพิ่มสินค้าที่คุณต้องการขายและดูรายการสินค้าเฉพาะของบัญชีคุณ</p>

        <form onSubmit={handleSubmit} className="mt-5 grid gap-3 md:grid-cols-2">
          <input
            className="rounded-md border px-3 py-2"
            value={form.title}
            onChange={handleOnChange}
            placeholder="ชื่อสินค้า"
            name="title"
          />

          <input
            className="rounded-md border px-3 py-2"
            value={form.description}
            onChange={handleOnChange}
            placeholder="รายละเอียดสินค้า"
            name="description"
          />

          <input
            type="number"
            className="rounded-md border px-3 py-2"
            value={form.price}
            onChange={handleOnChange}
            placeholder="ราคา (บาท)"
            name="price"
          />

          <input
            type="number"
            className="rounded-md border px-3 py-2"
            value={form.quantity}
            onChange={handleOnChange}
            placeholder="จำนวน"
            name="quantity"
          />

          <select
            className="rounded-md border px-3 py-2"
            name="categoryId"
            onChange={handleOnChange}
            required
            value={form.categoryId}
          >
            <option value="" disabled>
              เลือกหมวดหมู่
            </option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <div className="md:col-span-2">
            {/* Reuse uploader with user-product image endpoints. */}
            <Uploadfile
              form={form}
              setForm={setForm}
              uploadImageApi={uploadUserProductImage}
              removeImageApi={removeUserProductImage}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-fit rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {loading ? "กำลังบันทึก..." : "เพิ่มสินค้า"}
          </button>
        </form>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-md">
        <h2 className="text-xl font-bold text-slate-900">รายการสินค้าของฉัน</h2>

        {products.length === 0 ? (
          <p className="mt-4 text-sm text-slate-600">ยังไม่มีสินค้าในบัญชีของคุณ</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border text-sm">
              <thead>
                <tr className="bg-slate-100 text-left">
                  <th className="px-3 py-2">รูป</th>
                  <th className="px-3 py-2">ชื่อสินค้า</th>
                  <th className="px-3 py-2">ราคา</th>
                  <th className="px-3 py-2">จำนวนคงเหลือ</th>
                  <th className="px-3 py-2">ขายแล้ว</th>
                  <th className="px-3 py-2">อัปเดตล่าสุด</th>
                  <th className="px-3 py-2">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {products.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="px-3 py-2">
                      {item.images?.[0]?.url ? (
                        <img
                          src={item.images[0].url}
                          alt={item.title}
                          className="h-16 w-16 rounded-md object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-md bg-slate-100 text-xs text-slate-500">
                          No image
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2">{item.title}</td>
                    <td className="px-3 py-2">{numberFormat(item.price)}</td>
                    <td className="px-3 py-2">{item.quantity}</td>
                    <td className="px-3 py-2">{item.sold}</td>
                    <td className="px-3 py-2">{dateFormat(item.updatedAt)}</td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="rounded-md bg-red-100 p-2 text-red-600 hover:bg-red-200"
                        title="ลบสินค้า"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProducts;
