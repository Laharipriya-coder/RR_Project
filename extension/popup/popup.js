function analyzeURL(currentURL) {
    chrome.storage.local.get(
        [
            "scannedURL",
            "rfScore",
            "svmScore",
            "logisticScore",
            "decisionTreeScore",
            "finalRisk",
            "lastReasons"

        ],
        data => {
            if (
                data.scannedURL !== currentURL
            ) {
                const resultData =
                    detectPhishing(currentURL);
                updateUI(resultData);
                return;
            }
            updateUI({

                rfScore:
                    data.rfScore || 0,

                svmScore:
                    data.svmScore || 0,

                logisticScore:
                    data.logisticScore || 0,

                decisionTreeScore:
                    data.decisionTreeScore || 0,

                finalRisk:
                    data.finalRisk || 0,

                reasons:
                    data.lastReasons || []

            });
        }
    );
}

function updateUI(resultData) {

    document.getElementById(
        "rfScore"
    ).innerText =
        resultData.rfScore.toFixed(3) + "%";

    document.getElementById(
        "svmScore"
    ).innerText =
        resultData.svmScore.toFixed(3) + "%";

    document.getElementById(
        "logisticScore"
    ).innerText =
        resultData.logisticScore.toFixed(3) + "%";

    document.getElementById(
        "decisionTreeScore"
    ).innerText =
        resultData.decisionTreeScore.toFixed(3) + "%";

    document.getElementById(
        "finalRisk"
    ).innerText =
        "FINAL RISK: " +
        resultData.finalRisk.toFixed(3) +
        "%";

    const result =
        document.getElementById(
            "result"
        );

    if (resultData.finalRisk >= 60) {
        result.innerHTML =
            "PHISHING WEBSITE";

        result.className =
            "danger";

        document.body.style.border =
            "7px solid #ff1744";
    }

    else {

        result.innerHTML =
            "SAFE WEBSITE";

        result.className =
            "safe";

        document.body.style.border =
            "7px solid #00e676";
    }

    let html = "<ul>";

    resultData.reasons.forEach(
        reason => {

            html +=
                "<li>" +
                reason +
                "</li>";
        }
    );

    html += "</ul>";

    document.getElementById(
        "reasons"
    ).innerHTML = html;
}

chrome.tabs.query(
    {
        active: true,
        currentWindow: true
    },

    tabs => {

        const currentURL =
            tabs[0].url;

        document.getElementById(
            "urlInput"
        ).value = currentURL;

        analyzeURL(currentURL);
    }
);

document.getElementById(
    "scanBtn"
).addEventListener(

    "click",

    () => {

        const enteredURL =
            document.getElementById(
                "urlInput"
            ).value.trim();

        if (enteredURL) {
            analyzeURL(enteredURL);
        }
    }
);

document.getElementById(
    "trainingBtn"
).addEventListener(

    "click",

    () => {

        chrome.tabs.create({

            url:
            chrome.runtime.getURL(
                "training/training.html"
            )

        });

    }
);