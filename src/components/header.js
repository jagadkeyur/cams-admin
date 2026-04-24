function Header(props) {
    const { title = 'Page', actions = [], back = "" } = props;
    const NavLink = ReactRouterDOM.NavLink;
    return (

        <div className="align-items-center bg-opacity-50 bg-secondary p-2 row mb-3">
            {
                back != "" &&
                <NavLink to={back} className="active align-items-center btn btn-primary btn-sm d-flex flex-0 w-auto">
                    <i className="fa fa-chevron-left fa-1x mr-2"></i>
                    <span> Back</span>
                </NavLink>
            }
            <div className="col-sm-6">
                <h5 className="mb-0">{title}</h5>
            </div>
            {
                actions.length > 0 &&
                <div className="col-sm-6 d-flex justify-content-end">
                    {
                        actions.map(action => {
                            return (
                                <NavLink to={action.route} className="btn btn-primary btn-sm">
                                    {action.text}
                                </NavLink>
                            )
                        })
                    }
                </div>
            }
        </div>
    )
}