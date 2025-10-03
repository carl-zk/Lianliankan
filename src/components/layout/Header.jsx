import React from 'react'
import PropTypes from 'prop-types'

const Header = ({ title, subtitle, children, className = '' }) => {
    return (
        <header className={`header ${className}`}>
            <div className="header-content">
                {title && <h1 className="header-title">{title}</h1>}
                {subtitle && <p className="header-subtitle">{subtitle}</p>}
                {children}
            </div>
        </header>
    )
}

Header.propTypes = {
    title: PropTypes.string,
    subtitle: PropTypes.string,
    children: PropTypes.node,
    className: PropTypes.string
}

export default Header
