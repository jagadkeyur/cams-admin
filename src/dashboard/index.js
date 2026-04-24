function Dashboard(props) {
    const Route = ReactRouterDOM.Route;
    return (
        <div>
            <Nav {...props} />
            <div id="layoutSidenav">
                <Sidebar {...props} />
                <Route exact path="/" component={AssociationsPage} />
                <Route exact path="/associations" component={AssociationsPage} />
                <Route exact path="/associations/add" component={AddAssociation} />
                <Route exact path="/web-entries" component={WebEntriesPage} />
                <Route exact path="/associations/edit/:id" component={AddAssociation} />
                <Route exact path="/account-groups" component={AccountGroupPage} />
                <Route exact path="/import-export" component={ImportExport} />
                <Route exact path="/menu-master" component={MenuMasterPage} />
                <Route exact path="/year-master" component={YearMasterPage} />
            </div>
        </div>
    )
}