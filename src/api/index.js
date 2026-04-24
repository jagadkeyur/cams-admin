
const api = axios.create({
    baseURL: api_url
})
api.interceptors.request.use(
    async (config) => {
        const token = await localStorage.getItem('token_admin')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (err) => {
        return Promise.reject(err)
    }
)