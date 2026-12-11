import { IMAGE_BASE } from "@/apis/apiInstance";
import { useEffect } from "react";

export function useFavicon(favicon?: string) {
    useEffect(() => {
        if (!favicon) return;

        const path = favicon.replace(/^\/+/, "");
        const faviconUrl = `${IMAGE_BASE}/${path}`;

        let link = document.querySelector<HTMLLinkElement>(
            'link[rel~="icon"]'
        );

        if (!link) {
            link = document.createElement("link");
            link.rel = "icon";
            document.head.appendChild(link);
        }

        link.href = faviconUrl;
    }, [favicon]);
}