function Login(props) {
    const [error, setError] = React.useState('');
    const onSubmit = async (e) => {
        e.preventDefault();
        let fd = new FormData(e.target);
        fd.append('action', 'login')
        const res = await axios.post(api_url, fd);
        const { data } = res;
        console.log("data", data);
        if (data.status == 200) {
            localStorage.setItem('token_admin', data.token)
            localStorage.setItem('admin', JSON.stringify(data.data));
            location.reload()
        } else {
            setError(data.message)
        }
    }
    return (
        <div id="layoutAuthentication">
            <div id="layoutAuthentication_content">
                <main>
                    <div className="container">
                        <div className="row justify-content-center">
                            <div className="col-lg-5">
                                <div className="card shadow-lg border-0 rounded-lg mt-5">
                                    <div className="card-header bg-primary text-center">
                                        <img src="../../assets/img/Image.png" className="w-100" />
                                        <h5 className="text-white font-weight-light my-4">Login</h5>
                                    </div>
                                    <div className="card-body">
                                        {
                                            error &&
                                            <div className="alert alert-danger" role="alert">
                                                {error}
                                            </div>
                                        }
                                        <form action="" onSubmit={onSubmit} method="post">
                                            <div className="form-floating mb-3">
                                                <input className="form-control" id="username" type="text" name="username" placeholder="Username" required />
                                                <label for="inputEmail">Username</label>
                                            </div>
                                            <div className="form-floating mb-3">
                                                <input className="form-control" id="password" type="password" name="password" placeholder="Password" required />
                                                <label for="inputPassword">Password</label>
                                            </div>
                                            {/* <div className="form-check mb-3">
                                                <input className="form-check-input" id="inputRememberPassword" type="checkbox" value="" />
                                                <label className="form-check-label" for="inputRememberPassword">Remember Password</label>
                                            </div> */}
                                            <div className="d-flex align-items-center justify-content-end mt-4 mb-0">
                                                {/* <a className="small" href="password.html">Forgot Password?</a> */}
                                                <button className="btn btn-primary" type="submit">Login</button>
                                            </div>
                                        </form>
                                    </div>
                                    {/* <div className="card-footer text-center py-3">
                                        <div className="small"><a href="register.html">Need an account? Sign up!</a></div>
                                    </div> */}
                                </div>
                            </div>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    )
}
