<script>
let audioContext;
let analyser;
let microphone;
let animationId;
let lastSaved = 0;

async function startDetection() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            audio: true
        });

        audioContext = new AudioContext();
        analyser = audioContext.createAnalyser();

        microphone = audioContext.createMediaStreamSource(stream);
        microphone.connect(analyser);

        analyser.fftSize = 256;

        detectNoise();

    } catch (error) {
        alert("Please allow microphone permission!");
    }
}

function detectNoise() {
    let data = new Uint8Array(analyser.frequencyBinCount);

    analyser.getByteFrequencyData(data);

    let total = 0;

    for (let i = 0; i < data.length; i++) {
        total += data[i];
    }

    let noise = Math.round(total / data.length);

    let status;

    if (noise < 15) {
        status = "Low";
    } else if (noise < 35) {
        status = "Moderate";
    } else {
        status = "High";
    }

    document.getElementById("noiseLevel").innerHTML = noise;
    document.getElementById("noiseStatus").innerHTML = status;

    if (Date.now() - lastSaved > 5000) {
        saveHistory(noise, status);
        lastSaved = Date.now();
    }

    animationId = requestAnimationFrame(detectNoise);
}

function saveHistory(noise, status) {
    let history = JSON.parse(localStorage.getItem("noiseHistory")) || [];

    let time = new Date().toLocaleTimeString();

    history.unshift({
        time: time,
        noise: noise,
        status: status
    });

    localStorage.setItem("noiseHistory", JSON.stringify(history));

    displayHistory();
}

function displayHistory() {
    let history = JSON.parse(localStorage.getItem("noiseHistory")) || [];

    let table = document.getElementById("historyData");

    table.innerHTML = "";

    if (history.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="3">No history available</td>
            </tr>`;
        return;
    }

    history.forEach(item => {
        table.innerHTML += `
            <tr>
                <td>${item.time}</td>
                <td>${item.noise}</td>
                <td>${item.status}</td>
            </tr>`;
    });
}

function stopDetection() {
    cancelAnimationFrame(animationId);

    if (audioContext) {
        audioContext.close();
    }
}

window.onload = displayHistory;
</script>