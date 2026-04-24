function AssociationsPage(props) {
  const tokenStr = localStorage.getItem("token");
  const [associations, setAssociations] = React.useState([]);
  const getAssociations = async () => {
    console.log("get");
    try {
      const res = await axios.get(`${api_url}?action=get_associations`);
      const { data } = res;
      if (data.status == 200) {
        setAssociations(data.list);
      } else {
        setAssociations([]);
      }
    } catch (error) {}
  };

  const onLogin = async (assoc_id) => {
    let fd = new FormData();
    fd.append("assoc_id", assoc_id);
    fd.append("action", "login_association");
    const res = await axios.post(api_url, fd);
    const { data } = res;
    console.log("data", data);
    if (data.status == 200) {
      window.open(
        `https://app.camsmedisoft.com/#/back-login/${data.assoc_id}`,
        "_BLANK"
      );
    } else {
      alert(data.message);
    }
  };

  const updateAssociation = async (val, id, column = "status") => {
    try {
      const fd = new FormData();
      fd.append("column", column);
      fd.append("value", val);
      const res = await axios.post(
        `${api_url}?action=update_status&id=${id}`,
        fd
      );
      const { data } = res;
      if (data.status == 200) {
        // alertify.success(data.message);
      } else {
        // alertify.error(data.message);
      }
    } catch (error) {}
  };
  React.useEffect(() => {
    getAssociations();
    $(document).on("click", ".active_deactive", function (e) {
      var ele = $(e.target);
      var id = ele.data("id");
      var checked = ele.prop("checked");
      console.log("clicked", id, ele.prop("checked"));
      updateAssociation(checked ? 1 : 0, id, "status");
    });
    $(document).on("click", ".active_deactive_auto_receipt", function (e) {
      var ele = $(e.target);
      var id = ele.data("id");
      var checked = ele.prop("checked");
      console.log("clicked", id, ele.prop("checked"));
      updateAssociation(checked ? 1 : 0, id, "auto_receipt_number");
    });

    $(document).on("click", ".btn-reset-password", function (e) {
      var ele = $(e.target);
      var id = ele.data("id");
      resetPasswordConfirm(id);
    });
    $(document).on("click", ".btn-login", function (e) {
      var ele = $(e.target);
      var id = ele.data("id");
      onLogin(id);
    });
  }, []);
  const actions = [
    {
      text: "Add Association",
      route: "/associations/add",
    },
  ];

  const deleteAssociation = async (id, dt) => {
    try {
      const res = await axios.get(
        `${api_url}?action=delete_association&assoc_id=${id}`
      );
      const { data } = res;
      if (data.status == 200) {
        getAssociations();
      }
    } catch (error) {}
  };

  const resetPasswordConfirm = (assoc_id) => {
    alertify.confirm(
      "Association Password Reset",
      "Are you sure you want to reset password? Be careful all related user to this association will be reset.",
      function () {
        resetPassword(assoc_id);
      },
      function () {}
    );
  };

  const resetPassword = async (assoc_id) => {
    try {
      const res = await axios.get(
        `${api_url}?action=reset_password&assoc_id=${assoc_id}`
      );
      const { data } = res;
      alertify.alert(data.message);
    } catch (error) {}
  };

  const onActionChange = (action, id, data) => {
    switch (action) {
      case "delete":
        alertify.confirm(
          "Association Delete",
          "Are you sure you want to delete this association? Be careful all related data will be erased related to this association.",
          function () {
            deleteAssociation(id, data);
          },
          function () {}
        );
        break;
      case "edit":
        window.location.href = "#/associations/edit/" + id;
        break;
      default:
        break;
    }
  };
  const renderSwitch = (value, record) => {
    console.log("val", value, "record", record);
    var str = "";
    var checked = value == 1 ? "checked" : "unchecked";
    var id = record.id;
    str = `<div class="form-check form-switch">
                        <input class="form-check-input active_deactive" type="checkbox" data-id="${id}" data-val="${value}" id="check-${id}" ${checked}>
                        <label class="form-check-label" for="check-{id}"></label>
                        </div>`;
    return str;
  };
  const renderSwitchReceipt = (value, record) => {
    console.log("val", value, "record", record);
    var str = "";
    var checked = value == 1 ? "checked" : "unchecked";
    var id = record.id;
    str = `<div class="form-check form-switch">
                        <input class="form-check-input active_deactive_auto_receipt" type="checkbox" data-id="${id}" data-val="${value}" id="check-receipt-${id}" ${checked}>
                        <label class="form-check-label" for="check-receipt-{id}"></label>
                        </div>`;
    return str;
  };
  const renderResetPassword = (value, record) => {
    console.log("val", value, "record", record);
    var str = "";
    var id = record.assoc_id;
    str = `<button type="button" data-id="${id}" class="btn-reset-password btn btn-primary btn-sm">Reset Password</button>`;
    return str;
  };
  const renderLoginButton = (value, record) => {
    console.log("val", value, "record", record);
    var str = "";
    var id = record.assoc_id;
    str = `<button type="button" data-id="${id}" class="btn-login btn btn-primary btn-sm">Login</button>`;
    return str;
  };
  return (
    <Content>
      <Header title={`Associations`} actions={actions} />
      <div className="container-fluid">
        <Table
          columns={[
            { field: "id" },
            {
              field: "createdAt",
              title: "Reg. Date",
              renderer: (value, record) => {
                return moment(new Date(value)).format("DD-MM-YYYY hh:mm A");
              },
              width: 150,
            },
            { field: "name", width: 150 },
            // { field: "gstin" },
            // { field: "assoc_id", title: "Assoc. ID" },
            { field: "username" },
            // { field: "address", width: 200 },
            // { field: "city" },
            // { field: "state" },
            {
              width: 200,
              title: "Reset Password",
              renderer: renderResetPassword,
            },
            {
              width: 100,
              title: "Login",
              renderer: renderLoginButton,
            },
            {
              field: "status",
              renderer: renderSwitch,
            },
            {
              field: "auto_receipt_number",
              renderer: renderSwitchReceipt,
            },
          ]}
          data={associations}
          actions={["edit", "delete"]}
          onAction={(action, id, data) => onActionChange(action, id, data)}
        />
      </div>
    </Content>
  );
}
