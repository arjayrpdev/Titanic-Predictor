document
  .getElementById("predictForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const payload = {
      pclass: parseInt(document.getElementById("pclass").value),
      sex: document.getElementById("sex").value,
      age: parseFloat(document.getElementById("age").value),
      sibsp: parseInt(document.getElementById("sibsp").value),
      parch: parseInt(document.getElementById("parch").value),
      fare: parseFloat(document.getElementById("fare").value),
      embarked: document.getElementById("embarked").value,
    };

    const resultDiv = document.getElementById("result");
    const gaugeFill = document.getElementById("gaugeFill");
    resultDiv.classList.add("hidden");

    try {
      const response = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Prediction failed");

      const data = await response.json();
      const percent = Math.round(data.probability * 100);

      resultDiv.className = "result " + (data.survived ? "survived" : "died");
      document.getElementById("resultLabel").textContent = data.survived
        ? "Likely survived"
        : "Likely did not survive";
      document.getElementById("resultPercent").textContent = percent + "%";

      resultDiv.classList.remove("hidden");
      gaugeFill.style.width = "0%";
      requestAnimationFrame(() => {
        gaugeFill.style.width = percent + "%";
      });
    } catch (err) {
      resultDiv.className = "result died";
      document.getElementById("resultLabel").textContent =
        "Something went wrong";
      document.getElementById("resultPercent").textContent = "—";
      resultDiv.classList.remove("hidden");
    }
  });
