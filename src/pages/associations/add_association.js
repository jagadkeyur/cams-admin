function AddAssociation(props) {
    const defaultForm = {
        name: '',
        location: '',
        short_code: '',
        sender_id: '',
        city: '',
        state: '',
        email: '',
        designation: '',
        start_year: '',
        end_year: '',
        mobile_number: '',
        office_number: '',
        residence_number: '',
        current_year: '',
        bank_name: '',
        sign_for: '',
        sms_limit: '10',
        mail_limit: '10',
    }
    const [formData, setFormData] = React.useState(defaultForm);
    const tokenStr = localStorage.getItem('token');
    const [loading, setLoading] = React.useState(false);
    const [year_masters, setYearMasters] = React.useState([]);
    const { id } = props.match.params;
    const YEARS = () => {
        const years = []
        const dateEnd = moment()
        const dateStart = moment().subtract(6, 'y')
        while (dateEnd.diff(dateStart, 'years') >= 0) {
            years.push({
                label: dateStart.format('YYYY'),
                value: dateStart.format('YYYY')
            })
            dateStart.add(1, 'year')
        }
        return years
    }

    const add_assoc = async (e) => {
        e.preventDefault();
        let fd = new FormData();
        for (var key in formData) {
            fd.append(key, formData[key]);
        }
        if (id > 0) fd.append('id', id);
        setLoading(true);
        const res = await api.post(`?action=insert_association`, fd);
        const { data } = res;
        setLoading(false);
        if (data.status == 200) {
            alertify.success("Association created successfully");
            window.location.href = "#/associations";
        } else {
            alertify.error("Error");
            // setError(data.message)
        }
    }
    React.useEffect(() => {
        getYearMasters();
        if (id > 0) {
            getAssociationDetails(id);
        }
        $("#addAssoc").validate({
            errorPlacement: function errorPlacement(error, element) { element.parent('.input-group').after(error); element.parent('.bootstrap-select').after(error); },
            rules: {
                email: {
                    regex: /^([a-zA-Z0-9_.+-])+\@(([a-zA-Z0-9-])+\.)+([a-zA-Z0-9]{2,4})+$/
                }
            }
        });
    }, [])
    const getYearMasters = async () => {
        console.log("get coms");
        try {
            const res = await api.get(`?action=get_year_masters`);
            const { data } = res;
            if (data.status == 200) {
                setYearMasters([...data.list])
            } else {
                setYearMasters([])
            }
        } catch (error) {
            console.log("error", error);
        }
    }

    const getAssociationDetails = async (id) => {
        try {
            const res = await api.get(`?action=get_association_details&id=${id}`);
            const { data } = res;
            if (data.status == 200) {
                setFormData(data.data);
            }
            console.log("data", data);
        } catch (error) {
            console.log("error", error)
        }
    }

    const onChange = (event) => {
        console.log("event", event.target.name);
        setFormData({ ...formData, [event.target.name]: event.target.value })
    }

    const readonly = id > 0 ? "readonly" : '';

    return (
        <Content>
            <Header title={`Add Association`} back="/associations" />
            <div className="position-relative">
                <form id="addAssoc" onSubmit={add_assoc} >
                    <div className="row">
                        <div className="mb-3 col-sm-12">
                            <TextInput form="addAssoc" label="Association name *" value={formData.name} onChange={onChange} extraClasses="required" type="text" name="name" placeholder="Enter association name" />
                        </div>
                    </div>
                    <div className="row">
                        <div className="mb-3 col-sm-12">
                            <TextInput form="addAssoc" label="Address" type="text" value={formData.location} onChange={onChange} multiline={true} name="location" placeholder="Enter address" />
                        </div>
                    </div>
                    <div className="row">
                        <div className="mb-3 col-sm-6">
                            {
                                id > 0 ?
                                    <TextInput readonly="readonly" form="addAssoc" {...readonly} label="Short code" value={formData.short_code} onChange={onChange} extraClasses="required" type="text" name="short_code" placeholder="Enter short code" />
                                    :
                                    <TextInput form="addAssoc" {...readonly} label="Short code" value={formData.short_code} onChange={onChange} extraClasses="required" type="text" name="short_code" placeholder="Enter short code" />
                            }
                        </div>
                        <div className="mb-3 col-sm-6">
                            <TextInput form="addAssoc" {...readonly} label="Sender ID" value={formData.sender_id} onChange={onChange} extraClasses="required" type="text" name="sender_id" placeholder="Enter sender id" />
                        </div>
                    </div>
                    <div className="row">
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="City" type="text" value={formData.city} onChange={onChange} name="city" placeholder="Enter city" />
                        </div>
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="State" type="text" value={formData.state} onChange={onChange} name="state" placeholder="Enter state" />
                        </div>
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="Email" extraClasses="required" value={formData.email} onChange={onChange} type="text" name="email" placeholder="Enter email" />
                        </div>
                    </div>
                    <div className="row">
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="Sign for" type="text" value={formData.sign_for} onChange={onChange} name="sign_for" placeholder="Enter sign for" />
                        </div>
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="Bank Name" extraClasses="required" type="text" value={formData.bank_name} onChange={onChange} name="bank_name" placeholder="Enter bank name" />
                        </div>
                        <div className="mb-3 col-sm-4">
                            <DropDown form="addAssoc" label="Financial Year" extraClasses="required" value={formData.current_year} onChange={onChange} type="text" name="current_year" listData={year_masters} valueField="val" labelField="Financial Year" />
                        </div>
                    </div>
                    <div className="row">
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="Mobile" extraClasses="required" value={formData.mobile_number} onChange={onChange} type="number" name="mobile_number" placeholder="Enter mobile number" />
                        </div>
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="Phone (o)" type="number" value={formData.office_number} onChange={onChange} name="office_number" placeholder="Enter office number" />
                        </div>
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="Phone (r)" type="number" value={formData.residence_number} onChange={onChange} name="residence_number" placeholder="Enter residence number" />
                        </div>
                    </div>
                    <div className="row">
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="Sms limit" type="number" extraClasses="required" value={formData.sms_limit} onChange={onChange} name="sms_limit" placeholder="Enter sms limit in number" />
                        </div>
                        <div className="mb-3 col-sm-4">
                            <TextInput form="addAssoc" label="Mail limit" type="number" extraClasses="required" value={formData.mail_limit} onChange={onChange} name="mail_limit" placeholder="Enter mail limit in number" />
                        </div>
                    </div>
                    <div className="row">
                        <div className="col-sm-12 my-3 d-flex justify-content-end">
                            <button type="submit" className="btn btn-sm btn-primary">Save</button>
                        </div>
                    </div>
                </form>
                {
                    loading &&
                    <div className="align-items-center bg-light bg-opacity-75 d-flex h-100 justify-content-center position-absolute rounded top-0 w-100"><h5>Saving....</h5></div>
                }
            </div>
        </Content>
    )
}