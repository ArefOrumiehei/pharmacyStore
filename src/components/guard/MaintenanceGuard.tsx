import { Navigate, useLocation } from "react-router";
import PageLoader from "../page-loader/PageLoader";
import { useSiteGlobalSettingQuery } from "@/queries/useSiteSettingsQueries";

interface MaintenanceGuardProps {
    children: React.ReactNode;
}

export default function MaintenanceGuard({
    children,
}: MaintenanceGuardProps) {
    const location = useLocation();
    const {data, isLoading} = useSiteGlobalSettingQuery();

    if (isLoading) {
        return <PageLoader />;
    }

    if (data?.generalSetting.isMaintenanceMode && location.pathname !== "/maintenance") {
        return <Navigate to="/maintenance" replace />;
    }

    return <>{children}</>;
}