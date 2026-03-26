import { NavLink } from "react-router-dom";
import useEcomStore from "../../store/ecom-store";
import {
  House,
  UserCog,
  SquareChartGantt,
  ShoppingBasket,
  ListOrdered,
  TicketPercent,
  LogOut 
} from "lucide-react";
const SidebarAdmin = () => {
  const user = useEcomStore((state) => state.user);
  const logout = useEcomStore((state) => state.logout);

  return (
    <div
      className="bg-gray-800 w-64 text-gray-100 
    flex flex-col h-screen"
    >
      <div
        className="h-24 bg-gray-900 flex items-center
      justify-center text-2xl font-bold"
      >
        Admin Panel
      </div>

      <nav className="flex-1 px-4 py-4 space-y-2">
        <NavLink
          to={'/'}
          className={({ isActive }) =>
            isActive
              ? "bg-gray-900 rounded-md text-white px-4 py-2 flex items-center"
              : "text-gray-300 px-4 py-2 hover:bg-gray-700 hover:text-white rounded flex items-center"
          }
        >
          <House className="mr-2" />
          Home
        </NavLink>

        {user?.role === "admin" && (
          <NavLink
            to={"manage"}
            className={({ isActive }) =>
              isActive
                ? "bg-gray-900 rounded-md text-white px-4 py-2 flex items-center"
                : "text-gray-300 px-4 py-2 hover:bg-gray-700 hover:text-white rounded flex items-center"
            }
          >
            <UserCog className="mr-2" />
            Manage
          </NavLink>
        )}

        <NavLink
          to={"category"}
          className={({ isActive }) =>
            isActive
              ? "bg-gray-900 rounded-md text-white px-4 py-2 flex items-center"
              : "text-gray-300 px-4 py-2 hover:bg-gray-700 hover:text-white rounded flex items-center"
          }
        >
          <SquareChartGantt className="mr-2" />
          Category
        </NavLink>

        <NavLink
          to={"product"}
          className={({ isActive }) =>
            isActive
              ? "bg-gray-900 rounded-md text-white px-4 py-2 flex items-center"
              : "text-gray-300 px-4 py-2 hover:bg-gray-700 hover:text-white rounded flex items-center"
          }
        >
          <ShoppingBasket className="mr-2" />
          Product
        </NavLink>

        <NavLink
          to={"orders"}
          className={({ isActive }) =>
            isActive
              ? "bg-gray-900 rounded-md text-white px-4 py-2 flex items-center"
              : "text-gray-300 px-4 py-2 hover:bg-gray-700 hover:text-white rounded flex items-center"
          }
        >
          <ListOrdered className="mr-2" />
          Orders
        </NavLink>

        <NavLink
          to={"coupons"}
          className={({ isActive }) =>
            isActive
              ? "bg-gray-900 rounded-md text-white px-4 py-2 flex items-center"
              : "text-gray-300 px-4 py-2 hover:bg-gray-700 hover:text-white rounded flex items-center"
          }
        >
          <TicketPercent className="mr-2" />
          Coupons
        </NavLink>
        
      </nav>
      
      

      <div>
        <button
          onClick={logout}
          className="w-full text-gray-300 px-4 py-2 hover:bg-gray-700 hover:text-white rounded flex items-center"
        >
          <LogOut  className="mr-2" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default SidebarAdmin;
