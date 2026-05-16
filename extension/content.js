(function () {

    console.log("CONTENT JS RUNNING");

    const currentURL =
        window.location.href;

    detectPhishing(currentURL);

})();