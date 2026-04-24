function MenuMasterPage(props) {
    const defaultForm = {
        type: 0,
        parent: 0,
        label: '',
        path: '',
        icon_class: '',
    };
    const [formData, setFormData] = React.useState(defaultForm)
    const [loading, setLoading] = React.useState(false);
    const [editRow, setEditRow] = React.useState(null);
    const [menus, setMenus] = React.useState([])
    const getMenus = async () => {
        console.log("get menus");
        try {
            const res = await axios.get(`${api_url}?action=get_menus`);
            const { data } = res;
            if (data.status == 200) {
                setMenus(data.list)
            } else {
                setMenus([])
            }
        } catch (error) {

        }
    }
    const onChange = (event) => {
        console.log("event", event.target.name);
        setFormData({ ...formData, [event.target.name]: event.target.value })
    }
    const onActionChange = (action, id, data) => {
        switch (action) {
            case 'delete':
                alertify.confirm(
                    'Member Delete',
                    'Are you sure you want to delete this menu?',
                    function () { deleteMenu(id) },
                    function () { }
                );
                break;
            case 'edit':
                var cmpData = menus;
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
    const addMenu = async (event) => {
        event.preventDefault();
        setLoading(true);
        const fd = new FormData(event.target);
        const res = await api.post(`?action=insert_menu`, fd);
        const { data } = res;
        setLoading(false);
        if (data.status == 200) {
            alertify.success('Saved Successfully');
            setFormData(defaultForm);
            getMenus();
        } else {
            alertify.error('Not Saved');
        }
    }
    const updateMenu = async (event) => {
        event.preventDefault();
        setLoading(true);
        const fd = new FormData(event.target);
        const res = await api.post(`?action=update_menu&id=${editRow.id}`, fd);
        const { data } = res;
        setLoading(false);
        if (data.status == 200) {
            setEditRow(null);
            setFormData(defaultForm);
            alertify.success('Updated Successfully');
            getMenus();
        } else {
            alertify.error('Not Updated');
        }
    }

    const updateMenuStatus = async (status, id) => {
        try {
            const fd = new FormData();
            fd.append('status', status);
            const res = await axios.post(`${api_url}?action=update_menu_status&id=${id}`, fd);
            const { data } = res;
            if (data.status == 200) {
                // alertify.success(data.message);
            } else {
                // alertify.error(data.message);
            }
        } catch (error) {

        }
    }
    const deleteMenu = async (id) => {
        const res = await api.get(`?action=delete_menu&id=${id}`);
        const { data } = res;
        if (data.status == 200) {
            alertify.success('Deleted Successfully');
            getMenus();
        } else {
            alertify.error('Not Deleted');
        }
    }
    React.useEffect(() => {
        getMenus();
        $("#addMenu").validate({
            errorPlacement: function errorPlacement(error, element) { element.parent('.input-group').after(error); element.parent('.bootstrap-select').after(error); },
        });
        $(document).on("click", ".active_deactive_menu", function (e) {
            var ele = $(e.target);
            var id = ele.data('id');
            var checked = ele.prop('checked');
            console.log("clicked", id, ele.prop('checked'));
            updateMenuStatus(checked ? 1 : 0, id)
        })
    }, [])
    const renderSwitch = (value, record) => {
        console.log("val", value, "record", record);
        var str = '';
        var checked = value == 1 ? 'checked' : 'unchecked';
        var id = record.id;
        str = `<div class="form-check form-switch">
                        <input class="form-check-input active_deactive_menu" type="checkbox" data-id="${id}" data-val="${value}" id="check-menu-${id}" ${checked}>
                        </div>`;
        return str;
    }
    return (
        <Content>
            <Header title="Menu Master" />
            <div className="row">
                <div className="col-sm-5">
                    <div className="card">
                        <div className="card-header">Add new menu</div>
                        <div className="card-body">
                            <form id="addMenu" onSubmit={editRow ? updateMenu : addMenu} >
                                <div className="mb-2">
                                    <DropDown label="Location" name="type" value={formData.type.toString()} onChange={onChange} listData={[
                                        { label: 'Left side', value: 0 },
                                        { label: 'Profile', value: 1 }
                                    ]} />
                                </div>
                                <div className="mb-2">
                                    <DropDown label="Parent menu" name="parent" value={formData.parent} onChange={onChange} listData={menus} labelField="label" valueField="id" />
                                </div>
                                <div className="mb-2">
                                    <TextInput label="Label" name="label" value={formData.label} onChange={onChange} />
                                </div>
                                <div className="mb-2">
                                    <TextInput label="Path" name="path" value={formData.path} onChange={onChange} />
                                </div>
                                <div className="mb-2">
                                    <TextInput label="Font awesome icon class" name="icon_class" value={formData.icon_class} onChange={onChange} />
                                </div>
                                <div className="mt-3">
                                    <button className="btn btn-md btn-primary">Save</button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
                <div className="col-sm-7">
                    <Table columns={[
                        { field: 'id', title: 'ID' },
                        { title: 'Icon', tmpl: '<i class="{icon_class}"></i>' },
                        { field: 'label', title: 'Label' },
                        { field: 'path', title: 'Path' },
                        {
                            field: 'status', renderer: renderSwitch

                        },
                    ]} unid="menu_table" data={menus} actions={['edit']} onAction={(action, id, data) => onActionChange(action, id, data)} />
                </div>
            </div>
        </Content>
    )
}