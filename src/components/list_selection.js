function ListSelection(props) {
    const [selectedList, setSelectedList] = React.useState([]);

    const { data = [], onChange = null } = props;
    const addItem = (list) => {
        console.log("list", list)
        let listArr = selectedList;
        if (listArr.findIndex(l => l == list) == -1)
            listArr.push(list);
        else
            alert("Already Added")
        setSelectedList(listArr);
        loadSelectedItems();

        if (onChange)
            onChange(listArr)
    }
    React.useEffect(() => {
        $(document).on('dblclick', '.list-group-item', function (e) {
            addItem($(this).text())
        })
    }, [])

    const loadSelectedItems = () => {
        $(".list-group.selected").html('')
        selectedList.map(list => {
            $(".list-group.selected").append(`
                <li class="list-group-item">${list}</li>
            `)
        })
    }
    return (
        <div className="row">
            <div className="col-sm-6">
                <ul className="list-group">
                    {
                        data.map(list => {
                            return (<li className="list-group-item" onClick={() => addItem(list)}>{list}</li>)
                        })
                    }
                </ul>
            </div>
            <div className="col-sm-6">
                <ul className="list-group selected">

                </ul>
            </div>
        </div>
    )
}