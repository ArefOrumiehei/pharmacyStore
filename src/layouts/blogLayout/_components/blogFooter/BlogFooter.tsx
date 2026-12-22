
import { Link } from "react-router";
import { IconPill } from "@tabler/icons-react";
import { useSiteGlobalSettingQuery } from "@/queries/useSiteSettingsQueries";
import { IMAGE_BASE } from "@/apis/apiInstance";

interface CategoryItem {
    slug: string;
    name: string;
    articlesCount: number;
}

export default function BlogFooter({ categories }: { categories: CategoryItem[] }) {
    const { data: globalSettings, isLoading } = useSiteGlobalSettingQuery();

    return (
        <footer className="flex flex-col items-center bg-white border-t border-blue-100 mt-6 sm:mt-8">
            <div className="container mx-auto px-4 py-6 sm:py-8 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-4 text-center sm:text-right">

                {/* Logo */}
                <Link to="/" className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 flex items-center justify-center">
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
                                <IconPill size={20} className="text-white" />
                            </div>
                        )}
                    </div>

                    <p className="text-sm font-bold text-blue-800">
                        مجله سلامت فارماپلاس
                    </p>
                </Link>

                {/* Category quick links */}
                {categories.length > 0 && (
                    <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-center">
                        {categories.slice(0, 4).map((cat) => (
                            <Link
                                key={cat.slug}
                                to={`/blog?category=${encodeURIComponent(cat.name)}`}
                                className="text-xs text-gray-400 hover:text-blue-800 transition-colors"
                            >
                                {cat.name}
                            </Link>
                        ))}
                    </div>
                )}

                {/* Navigation */}
                <div className="flex items-center gap-3 sm:gap-4 text-xs text-gray-400 flex-wrap justify-center">
                    <Link to="/" className="hover:text-blue-800 transition-colors">
                        فروشگاه
                    </Link>
                    <Link to="/aboutus" className="hover:text-blue-800 transition-colors">
                        درباره ما
                    </Link>
                    <Link to="/contactus" className="hover:text-blue-800 transition-colors">
                        تماس با ما
                    </Link>
                </div>

                
            </div>
            <div className="pb-6">
                {/* Copyright */}
                <p className="text-xs text-gray-400">
                    {globalSettings?.generalSetting.copyrightText}
                </p>
            </div>
        </footer>
    );
}
