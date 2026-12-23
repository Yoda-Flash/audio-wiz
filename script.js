const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

const playIcon = document.getElementById("play-icon");
const pauseIcon = document.getElementById("pause-icon");
const playPauseButton = document.querySelector(".play-pause-button");

const nowPlayingText = document.getElementById("file-name");
const currentTime = document.getElementById("current-time");
const duration = document.getElementById("duration");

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

    const barWidth = canvas.width / data.length; // define a bar width

    for (let i = 0; i < data.length; i++) { // loop through all frequencies in our data
        const height = data[i];

        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth - 1,
            height
        ); // create one bar!
    }

    requestAnimationFrame(draw);
}
