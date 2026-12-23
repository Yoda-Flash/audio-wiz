const audio = new Audio(`data:audio/mp3;base64,${AUDIO_DATA}`);

const canvas = document.getElementById("entrance-canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

document.addEventListener("click", (event) => {
    audio.play();

    document.body.style.transition = `opacity ${audio.duration}s ease-out`;

    document.body.classList.add("fade-out");

    audio.addEventListener("ended", () => {
        window.location.href = "viz.html";
    });
});

let audioCtx;
let analyzer;
let data;

audio.onplay = () => { // upon playing the song
    console.log("Playing");
    if (!audioCtx) { // make sure everything is only initialized once
        audioCtx = new AudioContext(); // if the browser-audio connection doesn't exist, create it!

        const source = audioCtx.createMediaElementSource(audio); // audio source
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer); // connect analyzer to the audio
        analyzer.connect(audioCtx.destination); // send to your speakers

        analyzer.fftSize = 1024; // scary fast fourier transform, the math that lets this happen

        data = new Uint8Array(analyzer.frequencyBinCount); // array of frequencies!

        draw();
    }

    audioCtx.resume();
};

const draw = () => {
    analyzer.getByteFrequencyData(data);

    ctx.clearRect(0, 0, canvas.width, canvas.height); // clear any other rectangles

    const barWidth = canvas.width / (data.length*0.1); // define a bar width

    for (let i = 0; i < (data.length*0.7); i++) { // loop through all frequencies in our data
        const height = data[i]*1.5;

        const goldGradient = ctx.createLinearGradient(
            i * barWidth,
            canvas.height - height,
            i * barWidth,
            canvas.height
        );

        goldGradient.addColorStop(0, '#604b29');
        goldGradient.addColorStop(0.25, '#C59B27');
        goldGradient.addColorStop(0.5, '#d2b66f');
        goldGradient.addColorStop(0.75, '#A67C1E');
        goldGradient.addColorStop(1, '#ce8a17');

        ctx.shadowColor = '#362409';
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

    requestAnimationFrame(draw);
}
