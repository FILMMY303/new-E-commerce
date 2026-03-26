import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import { ShoppingCart } from 'lucide-react'
import { getProductById } from '../api/product'
import useEcomStore from '../store/ecom-store'
import { numberFormat } from '../utils/number'

const ProductDetail = () => {
  const { id } = useParams()
  const actionAddtoCart = useEcomStore((state) => state.actionAddtoCart)
  const [product, setProduct] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState('')
  const [loading, setLoading] = useState(true)

  // Load product detail and set first image as default preview whenever id changes.
  useEffect(() => {
    const loadProduct = async () => {
      try {
        const res = await getProductById(id)
        setProduct(res.data)
        setSelectedImage(res.data?.images?.[0]?.url || '')
      } catch (err) {
        console.log(err)
        toast.error('ไม่พบข้อมูลสินค้า')
      } finally {
        setLoading(false)
      }
    }

    loadProduct()
  }, [id])

  // Add current product with chosen quantity to global cart state.
  const handleAddToCart = () => {
    if (!product) return
    actionAddtoCart(product, quantity)
    toast.success('เพิ่มสินค้าเข้าตะกร้าแล้ว')
  }

  if (loading) {
    return <div className="mx-auto max-w-6xl py-10">Loading product...</div>
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl py-10 space-y-4">
        <p className="text-2xl font-bold">ไม่พบสินค้า</p>
        <Link to="/shop" className="text-blue-600 underline">
          กลับไปหน้ารายการสินค้า
        </Link>
      </div>
    )
  }

  // Normalize stock value for consistent UI checks.
  const stock = product.quantity || 0

  return (
    <div className="mx-auto max-w-6xl py-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">สินค้า / รายละเอียด</p>
          <h1 className="text-3xl font-bold text-slate-900">{product.title}</h1>
        </div>
        <Link to="/shop" className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
          กลับไปเลือกสินค้า
        </Link>
      </div>

      <div className="grid gap-8 rounded-3xl bg-white p-6 shadow-lg md:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-4">
          <div className="overflow-hidden rounded-3xl bg-slate-100">
            {selectedImage ? (
              <img src={selectedImage} alt={product.title} className="h-[420px] w-full object-cover" />
            ) : (
              <div className="flex h-[420px] items-center justify-center text-slate-400">No Image</div>
            )}
          </div>

          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((image) => (
                <button
                  key={image.id}
                  type="button"
                  onClick={() => setSelectedImage(image.url)}
                  className={`overflow-hidden rounded-2xl border ${selectedImage === image.url ? 'border-slate-900' : 'border-slate-200'}`}
                >
                  <img src={image.url} alt={product.title} className="h-24 w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6 rounded-3xl bg-slate-50 p-6">
          <div className="space-y-2">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-500">{product.category?.name || 'General'}</p>
            <p className="text-4xl font-bold text-emerald-700">{numberFormat(product.price)} บาท</p>
            <p className="leading-7 text-slate-600">{product.description}</p>
          </div>

          <div className="grid gap-4 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">คงเหลือ</p>
              <p className="text-lg font-semibold text-slate-900">{stock}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">ขายแล้ว</p>
              <p className="text-lg font-semibold text-slate-900">{product.sold}</p>
            </div>
            <div>
              <p className="text-sm text-slate-500">สถานะ</p>
              <p className={`text-lg font-semibold ${stock > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {stock > 0 ? 'พร้อมขาย' : 'สินค้าหมด'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <label className="block text-sm font-medium text-slate-700">จำนวน</label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={Math.max(stock, 1)}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(Number(e.target.value || 1), Math.max(stock, 1))))}
                className="w-24 rounded-xl border border-slate-300 px-3 py-2"
                disabled={stock < 1}
              />
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={stock < 1}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 font-medium text-white disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                <ShoppingCart size={18} />
                เพิ่มลงตะกร้า
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-dashed border-slate-300 p-4 text-sm leading-7 text-slate-600">
            ชำระเงินได้ทั้งแบบจำลองและแนบหลักฐานการโอน จากนั้นตรวจสอบสถานะคำสั่งซื้อและสถานะชำระเงินได้ในหน้าประวัติคำสั่งซื้อ
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
