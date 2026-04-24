const removeScripts = (sources) => {
    sources.map(source => {
        console.log("source", source)
        var scrpt = document.querySelector(`script[src='${source}']`);
        if (scrpt) {
            document.body.removeChild(scrpt);
        }
    })
}

const addScript = (source) => {
    // let newScripts = scripts;
    var scrpt = document.querySelector(`script[src='${source}']`);
    if (!scrpt) {

        const script = document.createElement('script');

        script.src = source;
        // script.async = true;

        document.body.appendChild(script);
    }

    // newScripts.push(script);
    // return newScripts;
}

const loadComponent = (source) => {
    // let newScripts = scripts;
    const script = document.createElement('script');

    script.src = source;
    // script.async = true;
    script.type = "text/babel";

    document.body.appendChild(script);

    // newScripts.push(script);
    // return newScripts;
}