function AccountGroupPage(props) {
    const defaultForm = {
        account_group: '',
    };
    const [account_groups, setAccountGroups] = React.useState([]);
    const [loading, setLoading] = React.useState(false);
    const [editRow, setEditRow] = React.useState(null);
    const [formData, setFormData] = React.useState(defaultForm)
    React.useEffect(() => {
        getAccountGroups();
        $("#addAccountGroup").validate({
            errorPlacement: function errorPlacement(error, element) { element.parent('.input-group').after(error); element.parent('.bootstrap-select').after(error); },
        });
    }, [])
    const getAccountGroups = async () => {
        console.log("get coms");
        try {
            const res = await api.get(`?action=get_account_groups`);
            const { data } = res;
            if (data.status == 200) {
                setAccountGroups([...data.list])
            } else {
                setAccountGroups([])
            }
        } catch (error) {
            console.log("error", error);
        }
    }
    const addAccountGroup = async (event) => {
        event.preventDefault();
        setLoading(true);
        const fd = new FormData(event.target);
        const res = await api.post(`?action=insert_account_group`, fd);
        const { data } = res;
        setLoading(false);
        if (data.status == 200) {
            alertify.success('Saved Successfully');
            setFormData(defaultForm);
            getAccountGroups();
        } else {
            alertify.error('Duplicate account group');
        }
    }
    const updateAccountGroup = async (event) => {
        event.preventDefault();
        setLoading(true);
        const fd = new FormData(event.target);
        const res = await api.post(`?action=update_account_group&id=${editRow.id}`, fd);
        const { data } = res;
        setLoading(false);
        if (data.status == 200) {
            setEditRow(null);
            setFormData(defaultForm);
            alertify.success('Updated Successfully');
            getAccountGroups();
        } else {
            alertify.error('Duplicate account group');
        }
    }
    const deleteAccountGroup = async (id) => {
        const res = await api.get(`?action=delete_account_group&id=${id}`);
        const { data } = res;
        if (data.status == 200) {
            alertify.success('Deleted Successfully');
            getAccountGroups();
        } else {
            alertify.error('Not Deleted');
        }
    }

    const onActionChange = (action, id, data) => {
        switch (action) {
            case 'delete':
                alertify.confirm(
                    'Member Delete',
                    'Are you sure you want to delete this account_group?',
                    function () { deleteAccountGroup(id) },
                    function () { }
                );
                break;
            case 'edit':
                var cmpData = account_groups;
                var dtt = cmpData.filter(dt => dt.id == id);
                console.log("dt", dtt);
                if (dtt.length > 0) {
                    setEditRow(dtt[0]);
                    setFormData(dtt[0]);
                }
                break;
            default:
                break;
        }
        if (action == 'delete') {

        }
    }

    const onChange = (event) => {
        console.log("event", event.target.name);
        setFormData({ ...formData, [event.target.name]: event.target.value })
    }

    return (
        <Content>
            <Header title="AccountGroup" />
            <div className="row">
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-header">
                            {editRow ? 'Update' : 'New'} Account Group
                        </div>
                        <div className="card-body">
                            <form className="form-step" id="addAccountGroup" onSubmit={editRow ? updateAccountGroup : addAccountGroup} >
                                <div className="mb-2">
                                    <TextInput onChange={onChange} value={formData.account_group} extraClasses="required" name="account_group" placeholder="Enter account group" label="AccountGroup" />
                                </div>
                                <div className="d-flex justify-content-end">
                                    <button type="submit" className="btn btn-primary btn-sm">{editRow ? 'Update' : 'Save'}</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
                <div className="col-sm-8">
                    <Table
                        columns={[
                            { field: 'id', title: 'ID' },
                            { field: 'account_group', title: 'Account Group' },
                        ]}
                        unid="account_group_table" data={account_groups} actions={['edit']} onAction={(action, id, data) => onActionChange(action, id, data)} />
                </div>
            </div>
        </Content>
    )
}