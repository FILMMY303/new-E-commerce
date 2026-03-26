import TableUsers from "../../components/admin/TableUsers";
import useEcomStore from "../../store/ecom-store";

const Manage = () => {
  const user = useEcomStore((state) => state.user);

  // Hard guard: only admin role can access user management table.
  if (user?.role !== "admin") {
    return (
      <div className="rounded-2xl bg-white p-6 shadow-md">
        <h1 className="text-2xl font-bold text-slate-900">จัดการผู้ใช้</h1>
        <p className="mt-2 text-slate-600">สิทธิ์นี้เปิดให้เฉพาะ admin เท่านั้น</p>
      </div>
    );
  }

  return (
    <div>
      {/* TableUsers contains user listing and moderation actions. */}
      <TableUsers />
    </div>
  );
};

export default Manage;
