function Content(props) {
    return (
        <div id="layoutSidenav_content">
            <main>
                <div className="container-fluid">
                    {props.children}
                </div>
            </main>
        </div>
    )
}