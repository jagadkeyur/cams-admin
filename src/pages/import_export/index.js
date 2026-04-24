function ImportExport(props) {
  const perPageRows = 100;
  const [progress, setProgress] = React.useState(0);
  const [uploading, setUploading] = React.useState(false);

  const splitArray = (arr) => {
    const blankData = [];
    for (var i in arr) blankData.push(arr[i]);
    const res = [];
    for (let i = 0; i < blankData.length; i += perPageRows) {
      const chunk = blankData.slice(i, i + perPageRows);
      res.push(chunk);
    }
    return res;
  };

  React.useEffect(() => {
    $("#uploadExcel").validate({
      errorPlacement: function errorPlacement(error, element) {
        element.parent(".input-group").after(error);
        element.parent(".bootstrap-select").after(error);
      },
    });
    getAssociations();
  }, []);
  const uploadExcel = async (e) => {
    e.preventDefault();
    setUploading(true);
    console.log("get");
    const fd = new FormData(e.target);
    try {
      const res = await axios.post(`${api_url}?action=get_excel_rows`, fd);
      const { data } = res;
      console.log("data", splitArray(data.data));
      const finalData = splitArray(data.data);
      uploadData(finalData[0], fd.get("assoc_id"), finalData, 0);
    } catch (error) {
      console.log("err", error);
    }
  };

  const uploadData = async (body, assoc_id = "", finalData, index) => {
    try {
      const res = await axios.post(
        `${api_url}?action=upload_excel&assoc_id=${assoc_id}`,
        { data: body }
      );
      const { data } = res;
      console.log("data", finalData.length, index);
      if (data.status == 200) {
        if (finalData.length > index + 1) {
          uploadData(finalData[index + 1], assoc_id, finalData, index + 1);
        }
        const progressVal = ((index + 1) * 100) / finalData.length;
        setProgress(progressVal);
        if (progressVal >= 100) {
          alertify.success(`Successfully Uploaded Your Data`);
          setTimeout(() => {
            setUploading(false);
            setProgress(0);
          }, 1000);
        }
      } else {
        alertify.error(data.message);
      }
    } catch (error) {
      console.log("err", error);
    }
  };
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
    } catch (error) { }
  };

  const downloadURI = (uri, name) => {
    var link = document.createElement("a");
    link.download = name;
    link.href = uri;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    // delete link;
  }

  const doneloadBackup = async (e) => {
    console.log("get");
    try {
      const res = await axios.get(`${api_url}?action=download_backup`);
      const { data } = res;
      console.log("download bacukp", data);
      const blob = new Blob([data]);                   // Step 3
      const fileDownloadUrl = URL.createObjectURL(blob); // Step 4
      // window.open(fileDownloadUrl, "_blank");
      downloadURI(fileDownloadUrl, `backup-cams-database-${moment(new Date()).format("DD-MM-YYYY hh-mm A")}.sql`);
    } catch (error) { }
  };
  return (
    <Content>
      <Header title="Import / Export" />
      <div className="row">
        <div className="col-sm-6 text-center">
          <div className="card">
            <div className="card-header">Download</div>
            <div className="card-body">
              <p>
                Click here to download formatted excel file for upload your
                already exiting member list
              </p>
              <a
                href={`${api_url}?action=download_excel`}
                download
                className="btn btn-lg btn-primary"
              >
                Download sample file
              </a>
            </div>
          </div>
          <div className="card mt-4">
            <div className="card-header">Backup Database</div>
            <div className="card-body">
              <p>
                Click here to backup all association backup database file
              </p>
              <button type="button"
                className="btn btn-lg btn-primary"
                onClick={doneloadBackup}
              >
                Download backup file
              </button>
            </div>
          </div>
        </div>
        <div className="col-sm-6 text-center">
          <div className="card">
            <div className="card-header">Download</div>
            <div className="card-body">
              <p>
                Click here to choose your excel file for import member data to
                CAMS
              </p>
              <form id="uploadExcel" onSubmit={uploadExcel}>
                <div className="mb-2">
                  <DropDown
                    name="assoc_id"
                    extraClasses="required"
                    label="Choose Association"
                    listData={associations}
                    labelField="name"
                    valueField="assoc_id"
                  />
                </div>
                <div className="mb-2">
                  <TextInput
                    type="file"
                    name="file"
                    extraClasses="required"
                    label="Choose Excel file to import"
                  />
                </div>
                <div className="my-3">
                  <button
                    className="btn btn-lg btn-primary"
                    disabled={uploading}
                  >
                    Import members
                  </button>
                </div>
                {uploading && (
                  <div className="my-3">
                    <label>Uploading : {progress.toFixed(0)}%</label>
                    <div class="progress">
                      <div
                        class="progress-bar progress-bar-striped progress-bar-animated"
                        role="progressbar"
                        aria-valuenow={progress}
                        aria-valuemin="0"
                        aria-valuemax="100"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </Content>
  );
}
