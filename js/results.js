document.addEventListener("DOMContentLoaded", () => {

    // ====================================================
    // READ STORED RESULT
    // ====================================================
    const stored = localStorage.getItem("epichronos_v2_result");

    if (!stored) {
        alert("No analysis data found. Please run assessment first.");
        window.location.href = "index.html";
        return;
    }

    const data = JSON.parse(stored);

    const riskCategory = data.risk_category || "Unknown";
    const riskScore = data.fscore ?? data.pclf ?? 0;
    const confidence = Math.round(riskScore * 100);

    // ====================================================
    // TEXT UPDATES
    // ====================================================
    document.querySelector(".risk-text").innerText =
        riskCategory.toUpperCase();

    document.getElementById("riskScore").innerText =
        riskScore.toFixed(2);

    document.getElementById("confidence").innerText =
        confidence + "%";

    // ====================================================
    // CLINICAL INTERPRETATION
    // ====================================================
    let interpretation = "";

    if (riskCategory === "Low") {
        interpretation =
            "No significant tumor-associated epigenetic patterns detected. Routine screening is recommended.";
    } else if (riskCategory === "Moderate") {
        interpretation =
            "Moderate epigenetic deviation observed. Follow-up monitoring and lifestyle risk assessment may be warranted.";
    } else if (riskCategory === "High") {
        interpretation =
            "Strong tumor-associated epigenetic signals detected. Further clinical evaluation is advised.";
    } else {
        interpretation =
            "Risk category could not be determined from available data.";
    }

    document.getElementById("interpretation").innerText = interpretation;

    // ====================================================
    // SIGNAL SUMMARY
    // ====================================================
    document.getElementById("tumorSignal").innerText =
        confidence + "% probability";

    document.getElementById("epiSignal").innerText =
        riskCategory;

    // ====================================================
    // VISUAL RISK STATE
    // ====================================================
    const panel = document.querySelector(".risk-panel");
    panel.classList.remove("low", "moderate", "high");
    panel.classList.add(riskCategory.toLowerCase());

    // ====================================================
    // EPIGENETIC AGE COMPARISON (VISUAL PROXY)
    // ====================================================
    const archive =
        JSON.parse(localStorage.getItem("epichronos_case_archive")) || [];

    const latestCase = archive[archive.length - 1];
    const chronologicalAge = Number(latestCase?.patient?.age ?? 50);
    const epigeneticAge = Math.round(
        chronologicalAge + (riskScore * 10)
    );

    let epiColor = "#64748b";
    if (riskCategory === "Low") epiColor = "#16a34a";
    if (riskCategory === "Moderate") epiColor = "#d97706";
    if (riskCategory === "High") epiColor = "#dc2626";

    const chartCanvas = document.getElementById("ageChart");

    if (chartCanvas && typeof Chart !== "undefined") {

        let ageChart = new Chart(chartCanvas, {
            type: "bar",
            data: {
                labels: ["Chronological Age", "Epigenetic Age (Estimated)"],
                datasets: [{
                    data: [chronologicalAge, epigeneticAge],
                    backgroundColor: ["#cbd5e1", epiColor],
                    borderRadius: 6
                }]
            },
            options: {
                plugins: { legend: { display: false } },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: "Age (years)" }
                    }
                }
            }
        });
    }

    // ====================================================
    // CASE ARCHIVE SIDEBAR
    // ====================================================
    const openBtn = document.getElementById("openSidebar");
    const closeBtn = document.getElementById("closeSidebar");
    const sidebar = document.getElementById("caseSidebar");
    const overlay = document.getElementById("sidebarOverlay");
    const caseList = document.getElementById("caseList");

    if (!openBtn || !closeBtn || !sidebar || !overlay || !caseList) return;

    function renderArchive() {
        caseList.innerHTML = "";

        if (archive.length === 0) {
            caseList.innerHTML = "<p>No cases stored.</p>";
            return;
        }

        archive.forEach(entry => {
            const score = Math.round(
                (entry.result.fscore ?? entry.result.pclf ?? 0) * 100
            );

            const risk = entry.result.risk_category.toLowerCase();

            const div = document.createElement("div");
            div.className = `case-item ${risk}`;
            div.innerHTML = `
                <strong>${entry.id}</strong><br>
                Risk: ${entry.result.risk_category} (${score}%)<br>
                Age: ${entry.patient.age}<br>
                <small>${entry.timestamp}</small>
            `;
            caseList.appendChild(div);
        });
    }

    openBtn.onclick = () => {
        sidebar.classList.add("open");
        overlay.classList.add("show");
        renderArchive();
    };

    closeBtn.onclick = () => {
        sidebar.classList.remove("open");
        overlay.classList.remove("show");
    };

    overlay.onclick = closeBtn.onclick;
});
