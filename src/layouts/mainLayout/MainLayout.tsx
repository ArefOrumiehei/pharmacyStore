import { Outlet, useLocation } from "react-router";
import Header from "./header/Header";
import Footer from "./footer/Footer";

function MainLayout() {
  const location = useLocation();
  const { pathname } = useLocation();
  const isProfile = pathname.startsWith("/profile");
  const isPaymentPage = location.pathname === "/checkout/payment";

  return (
    <div className="flex flex-col min-h-screen pb-18 md:pb-0 bg-gray-50/50">
      <Header />
      <main className="flex-1 w-full mx-auto px-1 sm:px-3 md:px-[2rem]">
        <Outlet />
      </main>
      {!isProfile && !isPaymentPage && <Footer />}
    </div>
  );
}

export default MainLayout;
