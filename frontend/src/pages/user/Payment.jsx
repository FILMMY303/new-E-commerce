import { useState } from "react";
import useEcomStore from "../../store/ecom-store";
import CheckoutForm from "../../components/CheckoutForm";
import { toast } from "react-toastify";
import { uploadProof } from "../../api/user";
import Resize from "react-image-file-resizer";
import { numberFormat } from "../../utils/number";

const Payment = () => {
  const token = useEcomStore((s) => s.token);
  const appliedCoupon = useEcomStore((s) => s.appliedCoupon);
  const getTotalPrice = useEcomStore((s) => s.getTotalPrice);
  const [proofFile, setUploadedProof] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Show coupon-adjusted total when coupon is active.
  const cartTotal = getTotalPrice();
  const finalTotal = appliedCoupon?.finalTotal || cartTotal;

  // Compress payment proof image on client before uploading.
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        setUploading(true);
        Resize.imageFileResizer(
          file,
          720,
          720,
          "JPEG",
          90,
          0,
          async (image) => {
            try {
              const res = await uploadProof(token, image);
              setUploadedProof(res.data);
              toast.success("อัปโหลดหลักฐานสำเร็จ");
            } catch (err) {
              console.log(err);
              toast.error("อัปโหลดหลักฐานล้มเหลว");
            } finally {
              setUploading(false);
            }
          },
          "base64"
        );
      } catch (err) {
        console.log(err);
        setUploading(false);
        toast.error("อัปโหลดหลักฐานล้มเหลว");
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-4">การชำระเงิน</h1>

        <div className="mb-6 rounded-2xl bg-slate-50 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">ยอดที่ต้องชำระ</p>
              <p className="text-3xl font-bold text-slate-900">{numberFormat(finalTotal)} บาท</p>
            </div>
            {appliedCoupon?.coupon && (
              <div className="rounded-xl bg-emerald-50 px-4 py-3 text-right">
                <p className="text-sm text-emerald-700">คูปองที่ใช้</p>
                <p className="font-semibold text-emerald-800">{appliedCoupon.coupon.code}</p>
              </div>
            )}
          </div>
        </div>
        
        {/* อัปโหลดหลักฐาน */}
        <div className="mb-4">
          <label className="block text-sm font-medium mb-2">
            แนบหลักฐานการชำระเงิน
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="block w-full text-sm text-gray-500
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
          {uploading && <p className="mt-2 text-sm text-slate-500">กำลังอัปโหลดหลักฐาน...</p>}
          {proofFile && (
            <div className="mt-2">
              <img src={proofFile.url} alt="Proof" className="w-32 h-32 object-cover" />
            </div>
          )}
        </div>
      </div>

      {/* CheckoutForm submits payment simulation and receives uploaded proof reference. */}
      <CheckoutForm 
        isSimulation={true} 
        proofFile={proofFile}
      />
    </div>
  );
};

export default Payment;
