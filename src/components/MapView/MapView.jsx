import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapView.css';

const defaultIcon = new Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34]
});

const selectedIcon = new Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconSize: [35, 57],
    iconAnchor: [17, 57],
    popupAnchor: [1, -54]
});

/* Компонент-ворнер для подписки на изменения bounds и уведомления родителя */
const BoundsWatcher = ({ onBoundsChange }) => {
    const map = useMap();
    useEffect(() => {
        if (!onBoundsChange) return;
        const report = () => {
            const b = map.getBounds();
            const ne = b.getNorthEast();
            const sw = b.getSouthWest();
            onBoundsChange({
                northEast: [ne.lat, ne.lng],
                southWest: [sw.lat, sw.lng],
            });
        };
        // initial report
        report();
        map.on('moveend zoomend', report);
        return () => {
            map.off('moveend zoomend', report);
        };
    }, [map, onBoundsChange]);
    return null;
};

const MapView = ({ clubs, onClubSelect, selectedClub, onBoundsChange }) => {

    const handleMarkerClick = (club) => {
        if (onClubSelect) {
            onClubSelect(club);
        }
    };

    return (
        <div className="map-container">
            <MapContainer
                center={[55.7558, 37.6173]}
                zoom={4}
                className="leaflet-map"
                zoomControl={false}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution=""
                    noWrap={true}
                />

                {(clubs || []).map((club) => {
                    const lat = Number(club?.latitude);
                    const lng = Number(club?.longitude);
                    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

                    const isSelected = selectedClub?.id === club.id;

                    return (
                        <Marker
                            key={club.id}
                            position={[lat, lng]}
                            icon={isSelected ? selectedIcon : defaultIcon}
                            eventHandlers={{
                                click: () => handleMarkerClick(club),
                            }}
                        />
                    );
                })}

                {/* Наблюдаем за границами карты и сообщаем родителю */}
                <BoundsWatcher onBoundsChange={onBoundsChange} />
            </MapContainer>
        </div>
    );
};

export default MapView;
