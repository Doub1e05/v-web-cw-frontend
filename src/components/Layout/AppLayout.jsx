import React from 'react';
import { Outlet } from 'react-router-dom';
import './AppLayout.css';

const AppLayout = ({ children }) => {
    return (
        <div className="app-layout">
            {children ?? <Outlet />}
        </div>
    );
};

export default AppLayout;