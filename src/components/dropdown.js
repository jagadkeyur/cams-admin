function DropDown(props) {
    const { label = '', multiple = false, placeholder = "Select", extraClasses = '', isEmptyFirst = false, name = '', listData = [], value = '', labelField = '', valueField = '' } = props;

    React.useEffect(() => {
        setTimeout(() => {
            $(`.selectpicker[name='${name}']`).selectpicker('val', value);
            $(`.selectpicker[name='${name}']`).selectpicker('refresh');
        }, 500);
    }, [listData, value])

    return (
        <div className="drop-down">
            {
                label != "" &&
                <label className="form-label">{label}</label>
            }
            <select className={`form-control selectpicker ${extraClasses}`} name={name} id={name} {...props}>
                <option value="">{placeholder}</option>
                {
                    listData.length > 0 && listData.map(dt => {
                        return (
                            <option value={valueField != '' ? dt[valueField] : dt.value}>{labelField != '' ? dt[labelField] : dt.label}</option>
                        )
                    })
                }
            </select>
        </div>
    )
}