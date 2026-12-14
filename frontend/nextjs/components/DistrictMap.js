"use client";

import Link from "next/link";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { STR } from "@/lib/i18n";
import { useLang } from "@/context/SiteContext";

const dotIcon = L.divIcon({
    className: "",
    html: '<div style="width:18px;height:18px;border-radius:50%;background:var(--accent);border:3px solid #fff;box-shadow:0 2px 10px rgba(10,68,202,0.5)"></div>',
    iconSize: [18, 18],
    iconAnchor: [9, 9],
});

export default function DistrictMap({ markers = [] }) {
    const { lang, pick } = useLang();
    const withLang = (href) => {
        if (!href) return "/";
        return lang === "ru" && !href.includes("?") ? `${href}?lang=ru` : href;
    };

    return (
        <MapContainer
            center={[50.4501, 30.5234]}
            zoom={11}
            scrollWheelZoom={false}
            style={{ height: "520px", width: "100%", background: "#F3F4F6" }}
            attributionControl={false}
        >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {markers.map((m, i) => (
                <Marker key={i} position={[Number(m.lat), Number(m.lng)]} icon={dotIcon}>
                    <Popup>
                        <div className="text-center">
                            <p className="text-[14px] font-semibold">{pick(m.label)}</p>
                            <Link
                                href={withLang(m.link)}
                                className="text-[13px] font-semibold text-accent underline"
                                data-testid={`map-marker-link-${i}`}
                            >
                                {pick(STR.more)} →
                            </Link>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
}