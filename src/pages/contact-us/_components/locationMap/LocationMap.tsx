
import { useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import { divIcon } from "leaflet";
import {
    IconMapPin,
    IconCopy,
    IconCheck,
    IconBrandGoogleMaps,
    IconExternalLink,
    IconMap,
} from "@tabler/icons-react";

import "leaflet/dist/leaflet.css";
import "./LocationMap.css";

interface LocationMapProps {
    lat: number | string;
    lng: number | string;
    title?: string;
    address?: string;
    zoom?: number;
}

export default function LocationMap({
    lat,
    lng,
    title = "موقعیت فروشگاه",
    address,
    zoom = 16,
}: LocationMapProps) {
    const [copied, setCopied] = useState(false);

    const latitude = Number(lat);
    const longitude = Number(lng);

    const isValid =
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180;

    if (!isValid) {
        return (
            <div className="rounded-xl border border-red-100 bg-red-50 p-3 sm:p-4 text-xs sm:text-sm text-red-600">
                مختصات موقعیت مکانی معتبر نیست.
            </div>
        );
    }

    const coordinates = `${latitude}, ${longitude}`;

    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

    const neshanUrl = `https://nshn.ir/?lat=${latitude}&lng=${longitude}`;

    const markerIcon = divIcon({
        className: "location-marker-wrapper",
        html: `<div class="location-marker"><span></span></div>`,
        iconSize: [32, 42],
        iconAnchor: [16, 42],
        popupAnchor: [0, -42],
    });

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(coordinates);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    return (
        <section
            dir="rtl"
            className="w-full overflow-hidden rounded-xl sm:rounded-2xl border border-gray-200 bg-white shadow-sm"
        >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 p-3 sm:p-4 lg:p-5">
                <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                    <div className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-lg sm:rounded-xl bg-blue-50 text-blue-700">
                        <IconMap size={18} className="sm:w-[22px] sm:h-[22px]" />
                    </div>

                    <div className="min-w-0">
                        <h3 className="truncate text-xs sm:text-sm lg:text-base font-bold text-gray-800">
                            {title}
                        </h3>
                        {address && (
                            <p className="mt-0.5 truncate text-[10px] sm:text-xs text-gray-500">
                                {address}
                            </p>
                        )}
                    </div>
                </div>

                <button
                    type="button"
                    onClick={handleCopy}
                    className="flex shrink-0 items-center gap-1 sm:gap-1.5 rounded-lg border border-gray-200 px-2 sm:px-3 py-1.5 sm:py-2 text-[10px] sm:text-xs font-medium text-gray-600 transition hover:bg-gray-50 active:scale-95"
                >
                    {copied ? (
                        <>
                            <IconCheck size={13} className="sm:w-4 sm:h-4 text-green-600" />
                            کپی شد
                        </>
                    ) : (
                        <>
                            <IconCopy size={13} className="sm:w-4 sm:h-4" />
                            کپی مختصات
                        </>
                    )}
                </button>
            </div>

            {/* Map */}
            <div className="location-map-container">
                <MapContainer
                    key={`${latitude}-${longitude}`}
                    center={[latitude, longitude]}
                    zoom={zoom}
                    scrollWheelZoom={false}
                    className="location-map"
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        maxZoom={19}
                    />

                    <Marker position={[latitude, longitude]} icon={markerIcon}>
                        <Popup>
                            <div dir="rtl" className="text-center text-xs sm:text-sm">
                                <strong>{title}</strong>
                                {address && <p className="mt-1">{address}</p>}
                            </div>
                        </Popup>
                    </Marker>
                </MapContainer>
            </div>

            {/* External Maps */}
            <div className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 p-3 sm:p-4">
                <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center justify-center gap-1.5 sm:gap-2 rounded-lg sm:rounded-xl bg-blue-50 px-2 sm:px-3 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-blue-700 transition hover:bg-blue-100 active:scale-[0.98]"
                >
                    <IconBrandGoogleMaps size={16} className="shrink-0 sm:w-[18px] sm:h-[18px]" />
                    <span>مشاهده در گوگل مپ</span>
                    <IconExternalLink size={12} className="shrink-0 sm:w-[14px] sm:h-[14px]" />
                </a>

                <a
                    href={neshanUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-w-0 items-center justify-center gap-1.5 sm:gap-2 rounded-lg sm:rounded-xl bg-green-50 px-2 sm:px-3 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-green-700 transition hover:bg-green-100 active:scale-[0.98]"
                >
                    <IconMapPin size={16} className="shrink-0 sm:w-[18px] sm:h-[18px]" />
                    <span>مشاهده در نشان</span>
                    <IconExternalLink size={12} className="shrink-0 sm:w-[14px] sm:h-[14px]" />
                </a>
            </div>
        </section>
    );
}
