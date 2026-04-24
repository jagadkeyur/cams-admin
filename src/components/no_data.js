function NoData(props) {
    const { src = 'https://assets2.lottiefiles.com/packages/lf20_atxkdesj.json', message = '' } = props;
    return (
        <div className="d-flex flex-column p-5 align-items-center justify-content-center">
            <div className="lottie">
                <lottie-player src={src} background="transparent" speed="1" autosize loop autoplay></lottie-player>
            </div>
            <h5 className="my-3">{message}</h5>
        </div>
    )
}