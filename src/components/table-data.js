function Table(props) {
    const { data = [], selectField = 'id', isDatatable = true, selectedData = [], onSelectionChange = null, selection = false, buttons = true, columns = [], columnNames = [], actions = [], onAction = null, unid = Math.floor(Math.random() * 1000000) + 1 } = props;
    // if (data.length <= 0) return null;
    let table = React.useRef(null);
    React.useEffect(() => {
        $(document).on('click', '.btn-delete', function (e) {
            console.log("data", data);
            var id = $(this).data('id');
            if (onAction != null)
                onAction('delete', id, data);
        })
        $(document).on('click', '.btn-edit', function (e) {
            console.log("data", data);
            var id = $(this).data('id');
            if (onAction != null)
                onAction('edit', id, data);
        })
        if (data.length > 0) {
            $(document).ready(function () {
                table.current = $(`#${unid}`).DataTable({
                    responsive: true,
                    "aaSorting": [],
                    'aoColumnDefs': [{
                        'bSortable': false,
                        'aTargets': ['nosort']
                    }],
                    // buttons: {
                    //     buttons: buttons ? [
                    //         {
                    //             extend: 'excel',
                    //             text: '<i class="fas fa-file-excel"></i>  EXCEL',
                    //             exportOptions: {
                    //                 columns: "thead th:not(.noExport)"
                    //             }
                    //         },
                    //         {
                    //             extend: 'pdf',
                    //             text: '<i class="fas fa-file-pdf"></i>  PDF',
                    //             exportOptions: {
                    //                 columns: "thead th:not(.noExport)"
                    //             }
                    //         },
                    //         {
                    //             extend: 'print',
                    //             text: '<i class="fas fa-print"></i> PRINT',
                    //             exportOptions: {
                    //                 columns: "thead th:not(.noExport)"
                    //             }
                    //         },
                    //     ] : [],
                    //     dom: {
                    //         button: {
                    //             className: 'btn btn-primary'
                    //         }
                    //     }
                    // }
                });
            })
        } else {
            if (isDatatable) {
                table.current.clear();
                $(`#${unid}`).find("tbody").find("tr").each((ind, ele) => {
                    console.log("html", $(ele)[0].outerHTML)
                    const tr = $($(ele)[0].outerHTML);
                    table.current.row.add(tr[0]).draw();
                })
            }
        }
    }, [])

    const onSelect = (row) => {
        if (onSelectionChange != null) {
            onSelectionChange(row);
        }
    }

    return (
        <table className="table table-responseive dt-table" id={unid} >
            <thead>
                <tr>
                    {
                        columns.length > 0 ?
                            columns.map((col, ind) => (
                                <th>{columnNames.length > 0 ? columnNames[ind] : col.toLocaleUpperCase()}</th>
                            ))
                            :
                            Object.keys(data[0]).map(dt => {
                                if (columns.length > 0 && !columns.includes(dt)) return null;
                                return (
                                    <th>{dt.toLocaleUpperCase()}</th>
                                )
                            })
                    }
                    {
                        actions.length > 0 &&
                        <th className="noExport nosort all">Actions</th>
                    }
                </tr>
            </thead>
            <tbody>
                {
                    data.map((row, index) => (
                        <tr className={selectedData.length > 0 && selectedData.findIndex(dt => dt[selectField] == row[selectField]) >= 0 ? 'bg-primary text-white' : ''} onClick={() => selection ? onSelect(row) : {}}>
                            {
                                columns.length > 0 ?
                                    columns.map((col, ind) => (
                                        <td>{row[col]}</td>
                                    ))
                                    :
                                    Object.keys(row).map(dt => {
                                        if (columns.length > 0 && !columns.includes(dt)) return null;
                                        return (
                                            <td>{row[dt]}</td>
                                        )
                                    })
                            }
                            {
                                actions.length > 0 &&
                                <td >
                                    {
                                        actions.map(dt => (
                                            <button type="button" data-id={row.id} className={`btn mx-1 btn-sm btn-${dt == 'delete' ? 'danger' : 'primary'} btn-${dt}`}>{dt == 'delete' ? <i className="fas fa-trash"></i> : dt == 'edit' ? <i className="fas fa-pen"></i> : <i className="fas fa-expand"></i>}</button>
                                        ))
                                    }
                                </td>

                            }
                        </tr>
                    ))
                }
            </tbody>
        </table>
    )
}