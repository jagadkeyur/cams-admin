function Table(props) {
    const { data = [], selectField = 'id', title = 'Print', selectedData = [], isDatatable = true, onSelectionChange = null, selection = false, buttons = true, columns = [], columnNames = [], actions = [], onAction = null, unid = Math.floor(Math.random() * 1000000) + 1 } = props;
    if (data.length <= 0) {
        console.log("null");
        return <div key='company_table'>
            <NoData message="No Data Found" />
        </div>
    }
    let table = React.useRef(null);
    var user = localStorage.getItem('user');
    user = user ? JSON.parse(user) : {};
    var rights = user.crud ? user.crud.split(",") : ['view', 'edit', 'delete'];
    console.log("right", rights.length)
    const renderButtons = (id) => {
        var str = '';
        actions.map(dt => {
            str += `<button type="button" data-id=${id} class="${`btn mx-1 btn-sm btn-${dt == 'delete' ? 'danger' : 'primary'} btn-${dt}-${unid}`}">${dt == 'delete' ? '<i class="fas fa-trash"></i>' : dt == 'edit' ? '<i class="fas fa-pen"></i>' : '<i class="fas fa-expand"></i>'}</button>`
        })
        return str;
    }
    React.useEffect(() => {

        $(document).on('click', '.btn-delete-' + unid, function (e) {
            console.log("data edit", data);
            var id = $(this).data('id');
            if (onAction != null)
                onAction('delete', id, data);
        })
        $(document).on('click', '.btn-edit-' + unid, function (e) {
            console.log("data edit", data);
            var id = $(this).data('id');
            console.log("data edit", id);
            if (onAction != null)
                onAction('edit', id, data);
        })
        $(document).on('click', '.btn-view-' + unid, function (e) {
            console.log("data edit", data);
            var id = $(this).data('id');
            console.log("data edit", id);
            if (onAction != null)
                onAction('view', id, data);
        })
        console.log("table", table.current, data)
        if (table.current == null) {
            table.current = $(`#${unid}`).grid({
                dataSource: data,
                columns: actions.length > 0 ? [...columns, { title: 'Actions', width: 150, tmpl: renderButtons('{id}') }] : columns,
                pager: { limit: 100 },
            });
            table.current.on('rowSelect', function (e, $row, id, record) {
                console.log("row", record);
                if (onSelectionChange)
                    onSelectionChange(record);
            });
        } else {
            if (data.length > 0) {
                table.current.clear();
                table.current.render(data);
                // table.current.reload();
            }
        }
    }, [data])

    const onSelect = (row) => {
        if (onSelectionChange != null) {
            onSelectionChange(row);
        }
    }

    return (<div>
        <table className="table table-responseive dt-table" id={unid} >

        </table>
    </div>)
}