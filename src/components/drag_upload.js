function DragUpload(props) {
    const { id = "" } = props;
    return (
        <div className="drag-image" id={id}>
            <button type="button" id={id}>Select Photo</button> <input type="file" name={id} id={id} hidden />
        </div>
    )
}