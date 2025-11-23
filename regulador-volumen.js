const mic = require("mic");
const { log10, sqrt } = Math;

let highCount = 0;
const THRESHOLD_DB = -45; // umbral (ajústalo)
const REQUIRED_CONSECUTIVE = 3;

const micInstance = mic({
  rate: "44100",
  channels: "1",
  debug: false,
  device: "default",
});

const stream = micInstance.getAudioStream();

const notifier = require("node-notifier");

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
      highCount++;
      console.log("muy fuerte")

      if (highCount >= REQUIRED_CONSECUTIVE) {
        console.log("🚨 *** ALERTA: HABLAS MUY FUERTE *** 🚨");
        notifier.notify({
          title: "Baja la voz",
          message: `Volumen: ${db.toFixed(1)} dB`,
          sound: 'Funk',
        });
        highCount = 0; // Reiniciar después de alertar
      }
      
    
  } else {
    console.log(`Normal: ${db.toFixed(1)} dB`);
    highCount = 0;
  }
});

stream.on("error", console.error);

micInstance.start();
console.log("🎤 Escuchando micrófono...");
