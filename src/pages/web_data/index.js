function WebEntriesPage(props) {
    const tokenStr = localStorage.getItem('token');
    const [web_entries, setWebEntries] = React.useState([]);
    const getWebEntries = async () => {
        console.log("get");
        try {
            const res = await axios.get(`${api_url}?action=get_web_entries`);
            const { data } = res;
            if (data.status == 200) {
                setWebEntries(data.list)
            } else {
                setWebEntries([])
            }
        } catch (error) {

        }
    }
    React.useEffect(() => {
        getWebEntries();
    }, [])
    return (
        <Content>
            <Header title={`Web Entries`} />
            <div className="container-fluid">
                <Table
                    columns={[
                        { field: 'firm_name', title: 'Firm name' },
                        { field: 'city' },
                        { field: 'email' },
                        { field: 'phone', title: 'Phone' },
                        { field: 'payment_mode', title: 'Payment mode' },
                    ]}
                    data={web_entries} />
            </div>
        </Content>
    )
}