async function loadMetrics() {
    const files = [
        chrome.runtime.getURL(
            "metrics/random_forest_metrics.json"
        ),
        chrome.runtime.getURL(
            "metrics/svm_metrics.json"
        ),
        chrome.runtime.getURL(
            "metrics/logistic_regression_metrics.json"
        ),
        chrome.runtime.getURL(
            "metrics/decision_tree_metrics.json"
        )
    ];

    const results = [];

    for (const file of files) {

        const response =
            await fetch(file);

        const data =
            await response.json();

        results.push(data);
    }

    buildTable(results);

    buildBestModel(results);

    buildAccuracyChart(results);

    buildPRFChart(results);

    buildROCChart(results);

    buildConfusionMatrices(results);

    buildConclusion(results);
}

function buildTable(results) {

    const tbody =
        document.querySelector(
            "#metricsTable tbody"
        );

    results.forEach(model => {

        tbody.innerHTML += `

        <tr>

            <td>${model.algorithm}</td>

            <td>${(model.accuracy * 100).toFixed(2)}%</td>

            <td>${(model.precision * 100).toFixed(2)}%</td>

            <td>${(model.recall * 100).toFixed(2)}%</td>

            <td>${(model.f1_score * 100).toFixed(2)}%</td>

            <td>${(model.roc_auc * 100).toFixed(2)}%</td>

        </tr>
        `;
    });
}

function buildBestModel(results) {

    let best =
        results[0];

    results.forEach(model => {

        if (
            model.accuracy >
            best.accuracy
        ) {

            best = model;
        }
    });

    document.getElementById(
        "bestModelName"
    ).innerText =
        best.algorithm;
}

function buildAccuracyChart(results) {

    new Chart(

        document.getElementById(
            "accuracyChart"
        ),

        {
            type: "bar",

            data: {

                labels:
                    results.map(
                        r => r.algorithm
                    ),

                datasets: [{

                    label: "Accuracy",

                    data:
                        results.map(
                            r =>
                            (
                                r.accuracy * 100
                            ).toFixed(2)
                        )
                }]
            }
        }
    );
}

function buildPRFChart(results) {

    new Chart(

        document.getElementById(
            "prfChart"
        ),

        {
            type: "bar",

            data: {

                labels:
                    results.map(
                        r => r.algorithm
                    ),

                datasets: [

                    {

                        label: "Precision",

                        data:
                            results.map(
                                r =>
                                (
                                    r.precision * 100
                                ).toFixed(2)
                            )
                    },

                    {

                        label: "Recall",

                        data:
                            results.map(
                                r =>
                                (
                                    r.recall * 100
                                ).toFixed(2)
                            )
                    },

                    {

                        label: "F1 Score",

                        data:
                            results.map(
                                r =>
                                (
                                    r.f1_score * 100
                                ).toFixed(2)
                            )
                    }
                ]
            }
        }
    );
}

function buildROCChart(results) {

    new Chart(

        document.getElementById(
            "rocChart"
        ),

        {
            type: "line",

            data: {

                labels:
                    results.map(
                        r => r.algorithm
                    ),

                datasets: [{

                    label: "ROC-AUC",

                    data:
                        results.map(
                            r =>
                            (
                                r.roc_auc * 100
                            ).toFixed(2)
                        )
                }]
            }
        }
    );
}

function buildConfusionMatrices(results) {

    const container =
        document.getElementById(
            "confusionContainer"
        );

    results.forEach(model => {

        const matrix =
            model.confusion_matrix;

        container.innerHTML += `

        <div class="confusionCard">

            <h3>
                ${model.algorithm}
            </h3>

            <div class="matrix">

                <div>
                    TN<br>
                    ${matrix[0][0]}
                </div>

                <div>
                    FP<br>
                    ${matrix[0][1]}
                </div>

                <div>
                    FN<br>
                    ${matrix[1][0]}
                </div>

                <div>
                    TP<br>
                    ${matrix[1][1]}
                </div>

            </div>

        </div>
        `;
    });
}

function buildConclusion(results) {

    let best =
        results[0];

    results.forEach(model => {

        if (
            model.f1_score >
            best.f1_score
        ) {

            best = model;
        }
    });

    document.getElementById(
        "finalConclusion"
    ).innerHTML =

        `
        Based on the phishing dataset evaluation,
        <strong>${best.algorithm}</strong>
        achieved the best overall performance
        with the highest F1-score and strong
        accuracy, precision, recall, and ROC-AUC values.

        <br><br>

        The comparison demonstrates how multiple
        machine learning algorithms can be used
        together for real-time phishing detection
        in browser extensions.
        `;
}

loadMetrics();