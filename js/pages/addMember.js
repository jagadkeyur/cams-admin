

$(document).ready(function () {
    // var contentWrapper = wizard.wrapInner(wrapperTemplate.format(options.contentContainerTag, "content " + options.clearFixCssClass, "")).children().first()

    var form = $("#regForm");
    console.log("form", form)

    form.children("div").steps({
        headerTag: "h4",
        bodyTag: "section",
        transitionEffect: "slideLeft",
        onStepChanging: function (event, currentIndex, newIndex) {
            form.validate().settings.ignore = ":disabled,:hidden";
            return form.valid();
        },
        onFinishing: function (event, currentIndex) {
            form.validate().settings.ignore = ":disabled";
            return form.valid();
        },
        onFinished: function (event, currentIndex) {
            form.submit();
        }
    });
    $.validator.addMethod(
        "regex",
        function (value, element, regexp) {
            var re = new RegExp(regexp);
            return this.optional(element) || re.test(value);
        },
        "Please fill in correct format"
    );
    form.validate({
        errorPlacement: function errorPlacement(error, element) { element.parent('.input-group').after(error); },
        rules: {
            gstin: {
                required: true,
                regex: '^([0]{1}[1-9]{1}|[1-2]{1}[0-9]{1}|[3]{1}[0-7]{1})([a-zA-Z]{5}[0-9]{4}[a-zA-Z]{1}[1-9a-zA-Z]{1}[zZ]{1}[0-9a-zA-Z]{1})+$'
            }
        }
    });
});