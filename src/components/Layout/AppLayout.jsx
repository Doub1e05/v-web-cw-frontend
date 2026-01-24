import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { normalizeImageSrc } from '../../utils/imageSrc';
import './AppLayout.css';

const AppLayout = ({ children }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef(null);

    const displayName = useMemo(() => {
        if (!user) return '';
        return user.full_name || user.email;
    }, [user]);

    const avatarSrc = useMemo(() => {
        if (!user?.avatar) return null;
        return normalizeImageSrc(user.avatar);
    }, [user?.avatar]);

    useEffect(() => {
        const onDocClick = (e) => {
            if (!menuRef.current) return;
            if (!menuRef.current.contains(e.target)) setMenuOpen(false);
        };
        document.addEventListener('mousedown', onDocClick);
        return () => document.removeEventListener('mousedown', onDocClick);
    }, []);

    return (
        <div className="app-layout">
            <header className="app-header">
                <div className="logo-section">
                    <Link to="/" className="app-logo">Турклубы РФ</Link>
                </div>
                <nav className="main-nav">
                    <Link to="/clubs">Клубы</Link>
                    <Link to="/news">Новости</Link>
                    <Link to="/members">Участники</Link>
                </nav>
                <div className="auth-section">
                    {user ? (
                        <div className="user-menu" ref={menuRef}>
                            <button
                                type="button"
                                className="avatar-button"
                                onClick={() => setMenuOpen(v => !v)}
                                aria-label="User menu"
                            >
                                {avatarSrc ? (
                                    <img
                                        src={avatarSrc}
                                        alt="avatar"
                                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/avatars/default.png'; }}
                                    />
                                ) : (
                                    <span className="avatar-fallback">{(displayName || 'U').slice(0, 1).toUpperCase()}</span>
                                )}
                            </button>
                            {menuOpen && (
                                <div className="dropdown-menu">
                                    <div className="dropdown-header">
                                        <div className="dropdown-name">{displayName}</div>
                                        <div className="dropdown-email">{user.email}</div>
                                    </div>
                                    <button className="dropdown-item" onClick={() => { setMenuOpen(false); navigate('/profile'); }}>
                                        Профиль
                                    </button>
                                    {user.role === 'admin' && (
                                        <>
                                            <button className="dropdown-item" onClick={() => { setMenuOpen(false); navigate('/admin/users'); }}>
                                                Пользователи
                                            </button>
                                            <button className="dropdown-item" onClick={() => { setMenuOpen(false); navigate('/admin/clubs'); }}>
                                                Клубы
                                            </button>
                                        </>
                                    )}
                                    <div className="dropdown-sep" />
                                    <button className="dropdown-item danger" onClick={() => { setMenuOpen(false); logout(); }}>
                                        Выйти
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="auth-buttons">
                            <Link to="/login" className="nav-btn">Вход</Link>
                            <Link to="/register" className="nav-btn primary">Регистрация</Link>
                        </div>
                    )}
                </div>
            </header>
            <main className="app-content">
                {children ?? <Outlet />}
            </main>
        </div>
    );
};

export default AppLayout;