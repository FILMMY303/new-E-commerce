// rafce
import { useEffect, useState } from "react";
import { getOrdersAdmin, changeOrderStatus, changePaymentStatus } from "../../api/admin";
import useEcomStore from "../../store/ecom-store";
import { toast } from "react-toastify";
import { numberFormat } from "../../utils/number";
import { dateFormat } from "../../utils/dateformat";


const TableOrders = () => {
  const token = useEcomStore((state) => state.token);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    // code body
    handleGetOrder(token);
  }, []);

  const handleGetOrder = (token) => {
    getOrdersAdmin(token)
      .then((res) => {
        setOrders(res.data);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const handleChangeOrderStatus = (token, orderId, orderStatus) => {
    // code
    console.log(orderId, orderStatus);
    changeOrderStatus(token, orderId, orderStatus)
      .then((res) => {
        console.log(res);
        toast.success("Update Status Success!!!");
        handleGetOrder(token);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  const handleChangePaymentStatus = (token, orderId, paymentStatus) => {
    changePaymentStatus(token, orderId, paymentStatus)
      .then((res) => {
        console.log(res);
        toast.success("Update Payment Status Success!!!");
        handleGetOrder(token);
      })
      .catch((err) => {
        console.log(err);
        const errorMessage = err?.response?.data?.message || "Update Payment Status Failed";
        toast.error(errorMessage);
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
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="container mx-auto p-4 bg-white shadow-md">
      <div>
        <table className="w-full">
          <thead>
            <tr className="bg-gray-200 border">
              <th>ลำดับ</th>
              <th>ผู้ใช้งาน</th>
              <th>วันที่</th>
              <th>สินค้า</th>
              <th>ยอดชำระ</th>
              <th>การชำระเงิน</th>
              <th>หลักฐาน</th>
              <th>สถานะ</th>
              <th>จัดการ</th>
            </tr>
          </thead>

          <tbody>
            {orders?.map((item, index) => {
              console.log(item);
              return (
                <tr key={index} className="border">
                  <td className="text-center">{index + 1}</td>
                  <td>
                    <p>{item.orderedBy.email}</p>
                    <p>{item.orderedBy.address}</p>
                  </td>

                  <td>
                    {dateFormat(item.createdAt)}
                  </td>

                  <td className="px-2 py-4">
                    {item.products?.map((product, index) => (
                      <li key={index}>
                        {product.product.title} {"  "}
                        <span className="text-sm">
                          {product.count} x{" "}
                          {numberFormat(product.product.price)}
                        </span>
                      </li>
                    ))}
                  </td>

                  <td>
                    <p>{numberFormat(item.finalTotal || item.cartTotal)}</p>
                    {item.couponCode && (
                      <p className="text-xs text-emerald-700">Coupon: {item.couponCode}</p>
                    )}
                  </td>

                  <td>
                    <span className={`rounded-full px-3 py-1 text-sm ${getPaymentStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                  </td>

                  <td>
                    {item.proofFile?.url ? (
                      <a href={item.proofFile.url} target="_blank" rel="noreferrer">
                        <img src={item.proofFile.url} alt="Proof" className="h-16 w-16 rounded-lg object-cover" />
                      </a>
                    ) : (
                      <span className="text-sm text-slate-400">No proof</span>
                    )}
                  </td>

                  <td>
                    <span
                      className={`${getStatusColor(item.orderStatus)} px-2 py-1 
rounded-full`}
                    >
                      {item.orderStatus}
                    </span>
                  </td>

                  <td>
                    <div className="flex flex-col gap-2">
                      <select
                        value={item.orderStatus}
                        onChange={(e) =>
                          handleChangeOrderStatus(token, item.id, e.target.value)
                        }
                      >
                        <option>Not Process</option>
                        <option>Processing</option>
                        <option>Completed</option>
                        <option>Cancelled</option>
                      </select>

                      <select
                        value={item.status}
                        onChange={(e) =>
                          handleChangePaymentStatus(token, item.id, e.target.value)
                        }
                      >
                        {!['pending_review', 'succeeded','failed'].includes(item.status) && (
                          <option value={item.status}>{item.status}</option>
                        )}
                        <option value="pending_review">pending_review</option>
                        <option value="succeeded">succeeded</option>
                        <option value="failed">failed</option>
                      </select>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TableOrders;
