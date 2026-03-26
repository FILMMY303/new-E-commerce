// rafce

import { useState, useEffect } from "react";
import { getOrders } from "../../api/user";
import useEcomStore from "../../store/ecom-store";
import { dateFormat } from "../../utils/dateformat";
import { numberFormat } from "../../utils/number";

const HistoryCard = () => {
  const token = useEcomStore((state) => state.token);
  // console.log(token);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (token) {
      hdlGetOrders(token);
    }
  }, [token]);

  const hdlGetOrders = (token) => {
    getOrders(token)
      .then((res) => {
        // console.log(res);
        setOrders(res.data.orders);
      })
      .catch((err) => {
        console.log(err);
        setOrders([]);
      });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Not Process":
        return "bg-gray-200";
      case "Processing":
        return "bg-blue-200";
      case "Completed":
        return "bg-green-200";
      case "Cancelled":
        return "bg-red-200";
      default:
        return "bg-slate-200";
    }
  };

  const getPaymentStatusColor = (status) => {
    switch (status) {
      case "pending_review":
        return "bg-amber-100 text-amber-800";
      case "succeeded":
        return "bg-emerald-100 text-emerald-800";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">ประวัติการสั่งซื้อ</h1>
      {orders.length === 0 && (
        <div className="rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
          ยังไม่มีคำสั่งซื้อในบัญชีของคุณ
        </div>
      )}
      {/* คลุม */}
      <div className="space-y-4">
        {/* Card Loop Order*/}
        {orders?.map((item, index) => {
          // console.log(item)
          return (
            <div key={index} className="bg-gray-100 p-4 rounded-md shadow-md">
              {/* ทีมงาน header */}
              <div className="flex justify-between mb-2">
                <div>
                  <p className="text-sm">Order date</p>
                  <p className="font-bold">{dateFormat(item.updatedAt)}</p>
                </div>
                <div>
                  <span className={`${getStatusColor(item.orderStatus)} 
                  px-2 py-1 rounded-full`}>
                    {item.orderStatus}
                  </span>
                </div>
              </div>

              <div className="mb-3 flex flex-wrap gap-3 text-sm text-slate-600">
                <span className={`rounded-full px-3 py-1 ${getPaymentStatusColor(item.status)}`}>
                  Payment: {item.status}
                </span>
                {item.couponCode && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                    Coupon: {item.couponCode}
                  </span>
                )}
              </div>

              {item.proofFile?.url && (
                <div className="mb-4 flex items-center gap-3 rounded-xl bg-white p-3 shadow-sm">
                  <img src={item.proofFile.url} alt="Proof" className="h-20 w-20 rounded-lg object-cover" />
                  <div>
                    <p className="font-semibold text-slate-900">หลักฐานการชำระเงิน</p>
                    <a href={item.proofFile.url} target="_blank" rel="noreferrer" className="text-sm text-blue-600 underline">
                      เปิดรูปหลักฐาน
                    </a>
                  </div>
                </div>
              )}
              {/* ทีมงาน table Loop Product*/}
              <div>
                <table className="border w-full">
                  <thead>
                    <tr className="bg-gray-200">
                      <th>สินค้า</th>
                      <th>ราคา</th>
                      <th>จำนวน</th>
                      <th>รวม</th>
                    </tr>
                  </thead>

                  <tbody>
                    {item.products?.map((product, index) => {
                      // console.log(product);
                      return (
                        <tr key={index}>
                          <td>{product.product.title}</td>
                          <td>{numberFormat(product.product.price)}</td>
                          <td>{product.count}</td>
                          <td>
                            {numberFormat(
                              product.count * product.product.price
                            )}{" "}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {/* ทีมงาน Total */}
              <div>
                <div className="text-right space-y-1">
                  <p>รวมสินค้า: {numberFormat(item.cartTotal)}</p>
                  <p>ส่วนลดคูปอง: {numberFormat(item.couponDiscount || 0)}</p>
                  <p className="font-semibold">ราคาสุทธิ: {numberFormat(item.finalTotal || item.cartTotal)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HistoryCard;
