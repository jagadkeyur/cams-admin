function TextInput(props) {
    const { label = '', placeholder = '', extraClasses = '', name = '', type = 'text', multiline = false, append = null, prepend = null } = props;
    return (
        <div className={`form-group ${type == 'checkbox' ? 'form-check' : ''}`}>
            {
                label != "" &&
                <label className="form-label">{label}</label>
            }
            <div className="input-group">
                {
                    prepend &&
                    <div className="input-group-prepend w-25">
                        {prepend}
                    </div>
                }
                {
                    multiline ?
                        <textarea rows={5} className={`${type == 'checkbox' ? 'form-check-input' : 'form-control'} ${extraClasses}`} name={name} placeholder={placeholder || `Enter ${name}`} {...props} ></textarea>
                        :
                        <input type={type} className={`${type == 'checkbox' ? 'form-check-input' : 'form-control'} ${extraClasses}`} name={name} placeholder={placeholder || `Enter ${name}`} {...props} />
                }
                {
                    append &&
                    <div className="input-group-append">
                        {append}
                    </div>
                }
            </div>
        </div>
    )
}