import React, { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Icon } from 'leaflet';
import { useNavigate } from 'react-router-dom';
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

const MapCenter = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
};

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
    const mapRef = useRef(null);
    const navigate = useNavigate();
    const [center, setCenter] = useState([55.7558, 37.6173]);
    const [zoom, setZoom] = useState(4);
    const [hoveredClub, setHoveredClub] = useState(null);

    useEffect(() => {
        if (selectedClub && mapRef.current) {
            setCenter([selectedClub.latitude, selectedClub.longitude]);
            setZoom(10);
        }
    }, [selectedClub]);

    const handleMarkerClick = (club) => {
        if (onClubSelect) {
            onClubSelect(club);
        }
        setCenter([club.latitude, club.longitude]);
        setZoom(12);
    };

    const handlePopupButtonClick = (club, e) => {
        e.stopPropagation();
        navigate(`/clubs/${club.id}`);
    };

    return (
        <div className="map-container">
            <MapContainer
                ref={mapRef}
                center={center}
                zoom={zoom}
                className="leaflet-map"
                zoomControl={false}
            >
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution=""
                    noWrap={true}
                />

                {clubs.map((club) => {
                    const isHovered = hoveredClub?.id === club.id;
                    const isSelected = selectedClub?.id === club.id;
                    const showPopup = isHovered || isSelected;

                    return (
                        <Marker
                            key={club.id}
                            position={[club.latitude, club.longitude]}
                            icon={isSelected ? selectedIcon : defaultIcon}
                            eventHandlers={{
                                click: () => handleMarkerClick(club),
                                mouseover: () => setHoveredClub(club),
                                mouseout: () => setHoveredClub(null)
                            }}
                        >
                            {showPopup && (
                                <Popup 
                                    className="custom-popup"
                                    closeButton={false}
                                >
                                    <div className="popup-content">
                                        <h4>{club.name}</h4>
                                        <p>{club.city}</p>
                                        <p>Участников: {club.members?.length || 0}</p>
                                        <button
                                            onClick={(e) => handlePopupButtonClick(club, e)}
                                            className="popup-button"
                                        >
                                            Посмотреть клуб
                                        </button>
                                    </div>
                                </Popup>
                            )}
                        </Marker>
                    );
                })}

                {/* Наблюдаем за границами карты и сообщаем родителю */}
                <BoundsWatcher onBoundsChange={onBoundsChange} />

                <MapCenter center={center} zoom={zoom} />
            </MapContainer>
        </div>
    );
};

export default MapView;
