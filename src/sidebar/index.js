function Sidebar(props) {
    const { page = '#dashboard' } = props;
    var user = localStorage.getItem('admin');
    user = user ? JSON.parse(user) : {};
    const logout = () => {
        localStorage.clear();
        location.reload();
    }
    const NavLink = ReactRouterDOM.NavLink;
    return (
        <div id="layoutSidenav_nav">
            <nav className="sb-sidenav accordion sb-sidenav-dark" id="sidenavAccordion">
                <div className="sb-sidenav-menu">
                    <div className="nav">
                        <NavLink className="nav-link" to="/">
                            <div className="sb-nav-link-icon"><i className="fas fa-users"></i></div>
                            Associations
                        </NavLink>
                        <NavLink className="nav-link" to="/account-groups">
                            <div className="sb-nav-link-icon"><i className="fas fa-users"></i></div>
                            Account Groups
                        </NavLink>
                        <NavLink className="nav-link" to="/menu-master">
                            <div className="sb-nav-link-icon"><i className="fas fa-menu"></i></div>
                            Menus
                        </NavLink>
                        <NavLink className="nav-link" to="/web-entries">
                            <div className="sb-nav-link-icon"><i className="fas fa-menu"></i></div>
                            Web entries
                        </NavLink>
                        <NavLink className="nav-link" to="/import-export">
                            <div className="sb-nav-link-icon"><i className="fas fa-users"></i></div>
                            Import / Export
                        </NavLink>
                        <NavLink className="nav-link" to="/year-master">
                            <div className="sb-nav-link-icon"><i className="fas fa-calendar"></i></div>
                            Year Master
                        </NavLink>
                    </div>
                </div>
                <div className="sb-sidenav-footer">
                    <div className="small">Logged in as:</div>
                    {user.username}
                </div>
            </nav>
        </div>
    )

}