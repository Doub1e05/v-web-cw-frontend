import React, { useEffect, useState, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getClubs } from "../services/api";
import MapView from "../components/MapView/MapView";
import ClubPreview from "../components/Club/ClubPreview";
import SearchBar from "../components/UI/SearchBar";
import { normalizeImageSrc } from '../utils/imageSrc';
import "./HomePage.css";

const HomePage = () => {
  const [clubs, setClubs] = useState([]);
  const [visibleClubs, setVisibleClubs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClub, setSelectedClub] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const visibleIdsRef = useRef("");

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      try {
        const res = await getClubs();
        if (!mounted) return;
        const payload = res.data ?? [];
        setClubs(payload);
        setVisibleClubs(payload);
        if (payload.length) setSelectedClub(payload[0]);
      } catch (err) {
        console.error("Ошибка загрузки клубов:", err);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, []);

  const handleBoundsChange = useCallback((bounds) => {
    if (!bounds || !clubs.length) return;
    const [neLat, neLng] = bounds.northEast;
    const [swLat, swLng] = bounds.southWest;
    const inBounds = clubs.filter(c => {
      const lat = Number(c.latitude);
      const lng = Number(c.longitude);
      return lat <= neLat && lat >= swLat && lng <= neLng && lng >= swLng;
    });

    // сравниваем по id чтобы не вызывать setState, если список не изменился
    const ids = inBounds.map(c => c.id).join(",");
    if (ids === visibleIdsRef.current) return;
    visibleIdsRef.current = ids;
    setVisibleClubs(inBounds);
  }, [clubs]);

  const handleSearch = (q) => setSearchQuery(q);

  const displayedClubs = (visibleClubs || []).filter(club => {
    if (!searchQuery?.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (club.name || "").toLowerCase().includes(q) || (club.city || "").toLowerCase().includes(q);
  });

  const handleClubSelect = useCallback((club) => {
    setSelectedClub(club);
  }, []);

  if (loading) return <div className="loading-screen"><p>Загрузка данных...</p></div>;

  const totalMembers = clubs.reduce((s, c) => s + (c.members?.length || 0), 0);
  const totalClubs = clubs.length;

  return (
    <div className="home-container">
      <div className="sidebar-panel">
        <div className="sidebar-header">
          <h1 className="sidebar-title"><span className="title-gradient">Турклубы</span> России</h1>
          <p className="sidebar-subtitle">{totalClubs} активных клубов</p>
        </div>

        <div className="search-wrapper">
          <SearchBar onSearch={handleSearch} placeholder="Поиск клубов..." />
        </div>

        <div className="clubs-list">
          <div className="section-header">
            <h3 className="section-title">Клубы в области карты</h3>
            <span className="section-count">{displayedClubs.length}</span>
          </div>
          <div className="clubs-scroll">
            {displayedClubs.map(club => (
              <ClubPreview
                key={club.id}
                club={club}
                isSelected={selectedClub?.id === club.id}
                onClick={() => handleClubSelect(club)}
              />
            ))}
          </div>
        </div>

        <div className="sidebar-footer">
          <div className="quick-stats">
            <div className="stat-item">
              <span className="stat-icon">🏔️</span>
              <span className="stat-value">{totalClubs}</span>
              <span className="stat-label">клубов</span>
            </div>
            <div className="stat-item">
              <span className="stat-icon">👥</span>
              <span className="stat-value">{totalMembers}</span>
              <span className="stat-label">участников</span>
            </div>
          </div>
        </div>
      </div>

      <div className="main-panel">
        <div className="main-header">
          <div className="header-info">
            <h2 className="header-title">{selectedClub ? selectedClub.name : 'Выберите клуб'}</h2>
            {selectedClub && <div className="header-subtitle"><span className="city-badge">{selectedClub.city}</span></div>}
          </div>
          <button className="view-all-button" onClick={() => navigate('/clubs')}>Все клубы →</button>
        </div>

        <div className="map-full-container">
          <div className="card map-full-card">
            <div className="card-header">
              <h3 className="card-title"><span className="card-icon">🗺️</span> Карта турклубов</h3>
              <div className="card-badge">{clubs.length} клубов</div>
            </div>
            <div className="card-content">
              <MapView
                clubs={clubs}
                onClubSelect={handleClubSelect}
                selectedClub={selectedClub}
                onBoundsChange={handleBoundsChange}
              />
            </div>
          </div>

          {selectedClub && (
            <div className="info-panel">
              <div className="info-card">
                <div className="info-header">
                  <div className="info-logo">{selectedClub.logo ? <img src={normalizeImageSrc(selectedClub.logo)} alt={selectedClub.name} /> : <span>🏔️</span>}</div>
                  <div className="info-title"><h4>{selectedClub.name}</h4><p className="info-city">{selectedClub.city}</p></div>
                </div>

                <div className="info-stats">
                  <div className="info-stat">
                    <span className="stat-icon">👥</span>
                    <div><div className="stat-value">{selectedClub.members?.length || 0}</div><div className="stat-label">Участников</div></div>
                  </div>
                  <div className="info-stat">
                    <span className="stat-icon">📰</span>
                    <div><div className="stat-value">{selectedClub.news?.length || 0}</div><div className="stat-label">Новостей</div></div>
                  </div>
                </div>

                <button className="details-button" onClick={() => navigate(`/clubs/${selectedClub.id}`)}>Подробнее о клубе</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HomePage;
