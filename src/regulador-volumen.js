const mic = require("mic");
const notifier = require("node-notifier");
const { log10, sqrt } = Math;

let highCount = 0;
const THRESHOLD_DB = -45;
const REQUIRED_CONSECUTIVE = 5;

let lastLog = 0;

const mapDbToScale = (db) => {
  const MIN_DB = -60; // límite inferior
  const MAX_DB = -40; // límite superior (muy fuerte)

  // clamp → evita pasar limites
  const clamped = Math.min(Math.max(db, MIN_DB), MAX_DB);

  // escala normalizada 1–10
  return Math.round(((clamped - MIN_DB) / (MAX_DB - MIN_DB)) * 9 + 1);
}

const startMic = () => {

  const micInstance = mic({
    rate: "44100",
    channels: "1",
    debug: false,
    device: "default",
    exitOnSilence: 0
  });

  const stream = micInstance.getAudioStream();

  micInstance.start();
  
  listenEvents(stream);
}

const listenEvents = (stream) => {
  stream.on("data", (data) => {
    if (!data || data.length < 2) return;

    let sum = 0;
    let samples = 0;

    for (let i = 0; i < data.length; i += 2) {
      const value = data.readInt16LE(i);
      sum += value * value;
      samples++;
    }

    const rms = sqrt(sum / samples);
    const db = 20 * log10(rms / 32768 + 1e-9);

    const scale = mapDbToScale(db);

    if (process.send) {
      process.send({ type: "db", value: scale });
    }

    if (Date.now() - lastLog > 300) {
      lastLog = Date.now();
    }

    if (db > THRESHOLD_DB) {
      highCount++;

      if (highCount >= REQUIRED_CONSECUTIVE) {
        notifier.notify({
          title: "Baja la voz",
          message: `Volumen: ${db.toFixed(1)} dB`,
          sound: "Funk"
        });

        highCount = 0;
      }
    } else {
      highCount = 0;
    }
  });

  stream.on("error", (err) => {
    console.error("Error en el mic:", err.message);
    setTimeout(startMic, 2000);
  });

  stream.on("close", () => {
    setTimeout(startMic, 2000);
  });
  
}

startMic();
