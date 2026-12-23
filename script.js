const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

canvas.width = window.innerWidth*0.9;
canvas.height = window.innerHeight*0.9;

window.addEventListener("resize", function () {
    canvas.width = window.innerWidth*0.9;
    canvas.height = window.innerHeight*0.9;
})

const playIcon = document.getElementById("play-icon");
const pauseIcon = document.getElementById("pause-icon");
const playPauseButton = document.querySelector(".play-pause-button");

const nowPlayingText = document.getElementById("file-name");
const currentTime = document.getElementById("current-time");
const duration = document.getElementById("duration");

const spellInput = document.getElementById("spell-label");
const spellList = new Set(SPELL_NAMES.map((name) => name.trim().toLowerCase()));
let isSpellInputted = false;
let lastSpellTimestamp;
let sinceLastSpell;
let randomColor;
let spellY;
const spells = [];

pauseIcon.style.visibility = "hidden";
playIcon.style.visibility = "visible";

audio.src = `data:audio/mp3;base64,${AUDIO_PATH}`;

const formatTime = (seconds) => {
    const m = Math.floor(seconds/60);
    const s = Math.floor(seconds % 60).toString().padStart(2, '0'); // Fill the first digit
    return `${m}:${s}`;
}

playPauseButton.addEventListener("click", () => {
    if (pauseIcon.style.visibility === "visible") {
        playIcon.style.visibility = "visible";
        pauseIcon.style.visibility = "hidden";
        audio.pause();
    } else {
        playIcon.style.visibility = "hidden";
        pauseIcon.style.visibility = "visible";
        audio.play();
    }
})

spellInput.addEventListener("keydown", async (e) => {
    if (e.key === "Enter") {
        const value = spellInput.value.trim().toLowerCase();
        isSpellInputted = spellList.has(value);
        if (isSpellInputted) {
            lastSpellTimestamp = Date.now();
            randomColor = Math.floor(Math.random() * 360);
            spellY = Math.floor(Math.random() * canvas.height);
        }
    }
})

file.onchange = () => { // makes the function run whenever you upload a file
    if (!file.files.length) return; // only run if a file was selected

    audio.src = URL.createObjectURL(file.files[0]); // turn your audio into usable data for your script
    nowPlayingText.innerText = `Now playing: ${file.files[0].name}`;

    playIcon.style.visibility = "visible";
    pauseIcon.style.visibility = "hidden";
    audio.pause();
};

let audioCtx;
let analyzer;
let data;

audio.onplay = () => { // upon playing the song
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 128; // scary fast fourier transform, the math that lets this happen

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
};

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
})

audio.addEventListener("ended", () => {
    playIcon.style.visibility = "visible";
    pauseIcon.style.visibility = "hidden";
})

audio.addEventListener("timeupdate", () => {
    currentTime.textContent = formatTime(audio.currentTime);
})

const draw = () => {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

    const barWidth = canvas.width / (data.length*0.5); // define a bar width

    for (let i = 0; i < (data.length*0.5); i++) { // loop through all frequencies in our data
        const height = data[i];

        const goldGradient = ctx.createLinearGradient(
            i * barWidth,
            canvas.height - height,
            i * barWidth,
            canvas.height
        );

        goldGradient.addColorStop(0, '#5e3a05');
        goldGradient.addColorStop(0.25, '#d66a23');
        goldGradient.addColorStop(0.5, '#d69723');
        goldGradient.addColorStop(0.75, '#9b4f24');
        goldGradient.addColorStop(1, '#7b3c17');

        ctx.shadowColor = '#381703';
        ctx.shadowBlur = 2;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;

        ctx.fillStyle = goldGradient;

        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth - 1,
            height
        ); // create one bar!
    }

    sinceLastSpell = (Date.now() - lastSpellTimestamp);

    if (isSpellInputted && sinceLastSpell <= 1500) {
        ctx.fillStyle = `hsl(${randomColor}, 90%, 55%)`;
        ctx.fillRect(
            sinceLastSpell*5,
            spellY,
            sinceLastSpell*10,
            barWidth*0.05
        );
    }

    requestAnimationFrame(draw);
}
