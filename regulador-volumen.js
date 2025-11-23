const mic = require("mic");
const { log10, sqrt } = Math;

const THRESHOLD_DB = -45; // umbral (ajústalo)

const micInstance = mic({
  rate: "44100",
  channels: "1",
  debug: false,
  device: "default",
});

const stream = micInstance.getAudioStream();

stream.on("data", (data) => {
  // Convertir buffer PCM a amplitudes
  let sum = 0;
  for (let i = 0; i < data.length; i += 2) {
    const value = data.readInt16LE(i);
    sum += value * value;
  }

  const rms = sqrt(sum / (data.length / 2));
  const db = 20 * log10(rms / 32768 + 1e-9);

  if (db > THRESHOLD_DB) {
    console.log(`\x1b[41m MUY FUERTE: ${db.toFixed(1)} dB \x1b[0m`);
  } else {
    console.log(`Normal: ${db.toFixed(1)} dB`);
  }
});

stream.on("error", console.error);

micInstance.start();
console.log("🎤 Escuchando micrófono...");
