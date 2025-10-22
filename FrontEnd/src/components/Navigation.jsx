import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaSignOutAlt } from 'react-icons/fa';
import { GoBell, GoBellFill } from "react-icons/go";
import img from "../assets/logo-img.png";

const Navigation = () => {
    const { user, logout, getUserRole } = useAuth();
    const location = useLocation();
    const userRole = getUserRole();

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
        }
    };

    // Define navigation links based on user role
    const getNavigationLinks = () => {
        
        const notificationIcon = <><GoBell style={{ fontSize: "15px", marginBottom:"-2.5px" }} /> Notifications</>;
        switch (userRole) {
            case 'ADMIN':
                return [
                    { path: '/admin/dashboard', label: 'Dashboard' },
                    { path: '/admin/customers', label: 'Customers' },
                    { path: '/admin/agents', label: 'Agents' },
                    { path: '/admin/policies', label: 'Policies' },
                    { path: '/admin/claims', label: 'Claims' },
                    { path: '/admin/notifications', label: notificationIcon },
                    { path: '/admin/profile', label: 'Profile' }
                ];
            case 'AGENT':
                return [
                    { path: '/agent/dashboard', label: 'Dashboard' },
                    { path: '/agent/customers', label: 'Customers' },
                    { path: '/agent/policies', label: 'Policies' },
                    { path: '/agent/claims', label: 'Claims' },
                    { path: '/agent/notifications', label: notificationIcon },
                    { path: '/agent/profile', label: 'Profile' }
                ];
            case 'CUSTOMER':
                return [
                    { path: '/customer/dashboard', label: 'Dashboard' },
                    { path: '/customer/policies', label: 'Policies' },
                    { path: '/customer/claims', label: 'Claims' },
                    { path: '/customer/notifications', label: notificationIcon },
                    { path: '/customer/profile', label: 'Profile' }
                ];
            default:
                return [];
        }
    };

    const navigationLinks = getNavigationLinks();

    const isActiveLink = (path) => {
        return location.pathname === path || location.pathname.startsWith(path + '/');
    };

    const getRoleDisplayName = () => {
        switch (userRole) {
            case 'ADMIN': return 'Admin';
            case 'AGENT': return 'Agent';
            case 'CUSTOMER': return 'Customer';
            default: return 'User';
        }
    };

    const getRoleIcon = () => {
        switch (userRole) {
            case 'ADMIN': return '👨‍💼';
            case 'AGENT': return '👤';
            case 'CUSTOMER': return '👥';
            default: return '🔐';
        }
    };
    const plink = navigationLinks[navigationLinks.length-1];
    return (
        <nav className="top-nav">
            <div className="nav-logo">
                <img src={img} alt="logo" style={{width:"30px",height:"30px"}}/> PoliZen {getRoleDisplayName()}
            </div>

            {navigationLinks.length > 0 && (
                <ul className="nav-links">
                    {navigationLinks.map((link, idx) => (
                        <>
                        {link.label!="Profile" && <li key={idx}>
                            <Link 
                                to={link.path} 
                                className={`nav-link ${isActiveLink(link.path) ? 'active' : ''}`}
                            >
                                {link.label}
                            </Link>
                        </li>}
                        </>
                    ))}
                </ul>
            )}

            <div className="nav-user">
                
                 <Link 
                    to={plink.path} 
                    className={`nav-link`}
                >
                   
                    <div style={{ 
                            width: 'fit-content', 
                            height: '32px', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'start',
                            fontSize: '12px',
                            gap:"6px"
                        }}>
                        <div style={{ 
                            width: '40px', 
                            height: '40px', 
                            backgroundColor: 'var(--primary-color)', 
                            borderRadius: '50%', 
                            display: 'flex', 
                            alignItems: 'center', 
                            justifyContent: 'center',
                            color: 'white',
                            fontSize: '32px'
                        }}>
                            <FaUser fontSize="15px"/>
                        </div>
                        <span>{user.name}</span>
                    </div>
                </Link>
                <button onClick={handleLogout} className="btn-logout">
                    <FaSignOutAlt />
                    <span>Logout</span>
                </button>
            </div>
        </nav>
    );
};

export default Navigation; 