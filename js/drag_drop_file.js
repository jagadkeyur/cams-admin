// let dropAreas = null;
// dropAreas = ;
function viewfile(file, dragText, button, input, dropArea) {
    let fileType = file.type;
    let validExtensions = ["image/jpeg", "image/jpg", "image/png"];
    if (validExtensions.includes(fileType)) {
        let fileReader = new FileReader();
        fileReader.onload = () => {
            let fileURL = fileReader.result;
            let imgTag = `<img src="${fileURL}" alt="image">`;
            dropArea.innerHTML = imgTag;
        }
        fileReader.readAsDataURL(file);
    } else {
        alert("This is not an Image File!");
        dropArea.classList.remove("active");
        dragText.textContent = "Drag & Drop to Upload File";
    }
}
$(document).ready(function () {
    document.querySelectorAll(".drag-image").forEach((dropArea, index) => {
        const dragText = dropArea.querySelector("h6"),
            button = dropArea.querySelector("button"),
            input = dropArea.querySelector("input");
        let file;
        console.log("drag", button);



        $(button).on('click', function (e) {
            $(input).trigger('click');
        })

        input.addEventListener("change", function () {

            file = this.files[0];
            dropArea.classList.add("active");
            viewfile(file, dragText, button, input, dropArea);
        });

        dropArea.addEventListener("dragover", (event) => {
            event.preventDefault();
            dropArea.classList.add("active");
            dragText.textContent = "Release to Upload File";
        });


        dropArea.addEventListener("dragleave", () => {
            dropArea.classList.remove("active");
            dragText.textContent = "Drag & Drop to Upload File";
        });

        dropArea.addEventListener("drop", (event) => {
            event.preventDefault();

            file = event.dataTransfer.files[0];
            viewfile(file, dragText, button, input, dropArea);
        });


    })
})
