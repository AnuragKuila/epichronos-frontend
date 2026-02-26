document.addEventListener("DOMContentLoaded", () => {

    const analyzeBtn = document.querySelector(".primary-btn");

    analyzeBtn.addEventListener("click", async () => {

        // ---------------------------
        // BUILD PAYLOAD (REAL DATA)
        // ---------------------------
        const payload = {
            patient: {
                age: Number(document.getElementById("age").value),
                sex: document.getElementById("sex").value,
                smoking: document.getElementById("smoking").checked
            },
            biomarkers: {
                RASSF1A_pct: document.getElementById("RASSF1A").value || null,
                SEPT9_pct: document.getElementById("SEPT9").value || null,
                APC_pct: document.getElementById("APC").value || null,
                SFRP1_pct: document.getElementById("SFRP1").value || null,
                LINE1_pct: document.getElementById("LINE1").value || null,

                miR21_FC: document.getElementById("miR21").value || null,
                miR34a_FC: document.getElementById("miR34a").value || null,
                miR155_FC: document.getElementById("miR155").value || null,
                miR122_FC: document.getElementById("miR122").value || null,

                EpiProxy: document.getElementById("EpiProxy").value || null,
                G: document.getElementById("G").value || null
            }
        };

        try {
            // ---------------------------
            // BACKEND CALL
            // ---------------------------
            const response = await fetch("http://127.0.0.1:8000/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Backend error");
            }

            const data = await response.json();

            // ---------------------------
            // SAVE CASE TO ARCHIVE (ONCE)
            // ---------------------------
            const archiveKey = "epichronos_case_archive";
            const archive =
                JSON.parse(localStorage.getItem(archiveKey)) || [];

            const caseId =
                `S${String(archive.length + 1).padStart(3, "0")}`;

            archive.push({
                id: caseId,
                timestamp: new Date().toLocaleString(),
                patient: payload.patient,
                biomarkers: payload.biomarkers,
                result: data
            });

            localStorage.setItem(
                archiveKey,
                JSON.stringify(archive)
            );

            // ---------------------------
            // STORE CURRENT RESULT
            // ---------------------------
            localStorage.setItem(
                "epichronos_v2_result",
                JSON.stringify(data)
            );

            // ---------------------------
            // REDIRECT
            // ---------------------------
            window.location.href = "results.html";

        } catch (error) {
            alert("Backend not reachable. Check if server is running.");
            console.error(error);
        }
    });
});
