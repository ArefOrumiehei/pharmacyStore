import { Outlet } from "react-router";
import { IconPill } from "@tabler/icons-react";
import { Link } from "react-router";
import Seo from "@/components/seo/Seo";
import { useSiteGlobalSettingQuery } from "@/queries/useSiteSettingsQueries";
import { IMAGE_BASE } from "@/apis/apiInstance";

const AuthLayout: React.FC = () => {
  const { data: globalSettings, isLoading } = useSiteGlobalSettingQuery();
  
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-blue-50/50 px-4 py-12" dir="rtl">
      <Seo noindex title="ورود به حساب کاربری | فارماپلاس" />
      {/* Logo */}
      {/* Logo */}
<Link to="/" className="flex items-center gap-2 mb-8">
  <div className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 flex items-center justify-center">
    {isLoading ? (
      <div className="w-full h-full rounded-xl bg-gray-200 animate-pulse" />
    ) : globalSettings?.logo ? (
      <img
        src={`${IMAGE_BASE}/${globalSettings.logo}`}
        alt="لوگوی فارماپلاس"
        className="w-full h-full object-contain"
      />
    ) : (
      <div className="w-full h-full rounded-xl bg-blue-800 flex items-center justify-center">
        <IconPill size={22} className="text-white" />
      </div>
    )}
  </div>

  <span className="text-xl sm:text-2xl font-bold text-blue-800">
    فارماپلاس
  </span>
</Link>

      {/* Card */}
      <div className="w-full max-w-md bg-white border border-blue-100 rounded-2xl shadow-sm p-8">
        <Outlet />
      </div>

      {/* Footer */}
      <p className="text-xs text-gray-400 mt-6">
        © ۱۴۰۵ فارماپلاس — تمامی حقوق محفوظ است
      </p>
    </div>
  );
};

export default AuthLayout;