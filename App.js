function App() {
    const token = localStorage.getItem('token_admin');
    const [isLogin, setIsLogin] = React.useState(false);
    React.useEffect(() => {
        if (token) {
            setIsLogin(true);
        } else {
            setIsLogin(false);
        }

    }, [token])
    return (
        <ReactRouterDOM.HashRouter>
            <div>
                {
                    isLogin ?
                        <Dashboard />
                        :
                        <Login />
                }
            </div>
        </ReactRouterDOM.HashRouter>
    );
}