
import { Link } from "react-router";
import { IconPill } from "@tabler/icons-react";
import { useSiteGlobalSettingQuery } from "@/queries/useSiteSettingsQueries";
import { IMAGE_BASE } from "@/apis/apiInstance";

export default function BlogHeaderTopBar() {
    const { data: globalSettings, isLoading } = useSiteGlobalSettingQuery();

    return (
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
            {/* Logo + breadcrumb */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                <Link to="/" className="flex items-center gap-2 flex-shrink-0">
                    <div className="w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center">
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
                                <IconPill size={18} className="text-white" />
                            </div>
                        )}
                    </div>

                    <span className="font-bold text-blue-800 text-sm hidden sm:block">
                        فارماپلاس
                    </span>
                </Link>

                <div className="w-px h-5 bg-blue-100 flex-shrink-0" />

                <Link
                    to="/blog"
                    className="text-sm font-bold text-gray-700 hover:text-blue-800 transition-colors truncate"
                >
                    مجله سلامت
                </Link>
            </div>

            {/* <SocialLinks /> */}
            <Link
                to="/"
                className="hidden sm:flex items-center gap-1 text-xs text-blue-800 hover:text-blue-600 bg-blue-50 hover:bg-blue-100 border border-blue-100 px-3 py-1.5 rounded-xl transition-all duration-200 flex-shrink-0"
            >
                رفتن به فروشگاه
            </Link>
        </div>
    );
}
