function YearMasterPage(props) {
    const defaultForm = {
        start_year: '',
        end_year: '',
    };
    const [year_masters, setYearMasters] = React.useState([]);
    const [loading, setLoading] = React.useState(false);
    const [editRow, setEditRow] = React.useState(null);
    const [formData, setFormData] = React.useState(defaultForm)
    React.useEffect(() => {
        getYearMasters();
        $("#addYearMaster").validate({
            errorPlacement: function errorPlacement(error, element) { element.parent('.input-group').after(error); element.parent('.bootstrap-select').after(error); },
        });
    }, [])
    const getYearMasters = async () => {
        console.log("get coms");
        try {
            const res = await api.get(`?action=get_year_masters`);
            const { data } = res;
            console.log("data", data.list)
            if (data.status == 200) {
                setYearMasters(data.list)
            } else {
                setYearMasters([])
            }
        } catch (error) {
            console.log("error", error);
        }
    }
    const addYearMaster = async (event) => {
        event.preventDefault();
        setLoading(true);
        const fd = new FormData(event.target);
        const res = await api.post(`?action=insert_year_master`, fd);
        const { data } = res;
        setLoading(false);
        if (data.status == 200) {
            alertify.success('Saved Successfully');
            setFormData(defaultForm);
            getYearMasters();
        } else {
            alertify.error('Not Saved');
        }
    }
    const updateYearMaster = async (event) => {
        event.preventDefault();
        setLoading(true);
        const fd = new FormData(event.target);
        const res = await api.post(`?action=update_year_master&id=${editRow.id}`, fd);
        const { data } = res;
        setLoading(false);
        if (data.status == 200) {
            setEditRow(null);
            setFormData(defaultForm);
            alertify.success('Updated Successfully');
            getYearMasters();
        } else {
            alertify.error('Not Updated');
        }
    }
    const deleteYearMaster = async (id) => {
        const res = await api.get(`?action=delete_year_master&id=${id}`);
        const { data } = res;
        if (data.status == 200) {
            alertify.success('Deleted Successfully');
            getYearMasters();
        } else {
            alertify.error('Not Deleted');
        }
    }

    const YEARS = () => {
        const years = []
        const dateEnd = moment().add(5, 'y')
        const dateStart = moment().subtract(15, 'y')
        while (dateEnd.diff(dateStart, 'years') >= 0) {
            years.push({
                label: dateStart.format('YYYY'),
                value: dateStart.format('YYYY')
            })
            dateStart.add(1, 'year')
        }
        return years
    }

    const onActionChange = (action, id, data) => {
        switch (action) {
            case 'delete':
                alertify.confirm(
                    'Member Delete',
                    'Are you sure you want to delete this year_master?',
                    function () { deleteYearMaster(id) },
                    function () { }
                );
                break;
            case 'edit':
                var cmpData = year_masters;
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
        if (event.target.name == "start_year") {
            setFormData({ ...formData, [event.target.name]: event.target.value, end_year: parseInt(event.target.value) + 1 })
        } else {
            setFormData({ ...formData, [event.target.name]: event.target.value })
        }
    }

    return (
        <Content>
            <Header title="YearMaster" />
            <div className="row">
                <div className="col-sm-4">
                    <div className="card">
                        <div className="card-header">
                            {editRow ? 'Update' : 'New'} Year Master
                        </div>
                        <div className="card-body">
                            <form className="form-step" id="addYearMaster" onSubmit={editRow ? updateYearMaster : addYearMaster} >
                                <div className="mb-3">
                                    <DropDown form="addYearMaster" value={formData.start_year} onChange={onChange} label="Start year" type="text" name="start_year" listData={YEARS()} />
                                </div>
                                <div className="mb-3">
                                    <DropDown form="addYearMaster" disabled="true" value={formData.end_year} onChange={onChange} label="End year" type="text" name="end_year" listData={YEARS()} />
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
                            { field: 'Financial Year', title: 'Financial Year' }
                        ]}
                        unid="year_master_table" data={year_masters} actions={['edit']} onAction={(action, id, data) => onActionChange(action, id, data)} />
                </div>
            </div>
        </Content>
    )
}