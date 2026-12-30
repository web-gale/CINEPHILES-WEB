// Efectos de sala sintetizados localmente. Sin muestras ni pistas musicales.
export function readLocal(key: string) {
  try {
    return localStorage.getItem("cine:" + key);
  } catch {
    return null;
  }
}
export function saveLocal(key: string, value: string) {
  try {
    localStorage.setItem("cine:" + key, value);
    return true;
  } catch {
    return false;
  }
}
let ctx: AudioContext | undefined;
export let enabled = readLocal("audio") === "1";
export function setAudio(value: boolean) {
  enabled = value;
  saveLocal("audio", value ? "1" : "0");
  if (value) effect("projector");
  else void ctx?.suspend().catch(() => {});
}
export function effect(
  type: "projector" | "curtain" | "clap" | "printer" | "seat" | "applause",
) {
  if (!enabled || typeof AudioContext === "undefined") return;
  try {
    const a = (ctx ??= new AudioContext());
    if (a.state === "suspended") void a.resume().catch(() => {});
    const start = a.currentTime;
    function noise(delay: number, length: number, freq: number, gain: number) {
      const buffer = a.createBuffer(
        1,
        Math.ceil(length * a.sampleRate),
        a.sampleRate,
      );
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = a.createBufferSource(),
        filter = a.createBiquadFilter(),
        volume = a.createGain();
      source.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = freq;
      const t = start + delay;
      volume.gain.setValueAtTime(0, t);
      volume.gain.linearRampToValueAtTime(gain, t + length * 0.12);
      volume.gain.exponentialRampToValueAtTime(0.0001, t + length);
      source.connect(filter).connect(volume).connect(a.destination);
      source.start(t);
    }
    switch (type) {
      case "clap":
        noise(0, 0.09, 1700, 0.22);
        noise(0.014, 0.1, 610, 0.16);
        break;
      case "seat":
        noise(0, 0.18, 360, 0.35);
        noise(0.07, 0.08, 820, 0.14);
        break;
      case "projector":
        for (let i = 0; i < 23; i++)
          noise(i * 0.046, 0.056, i % 2 ? 800 : 1300, 0.08);
        noise(0.04, 0.95, 180, 0.19);
        break;
      case "curtain":
        noise(0, 1.3, 570, 0.19);
        noise(0.16, 1, 280, 0.17);
        break;
      case "printer":
        for (let i = 0; i < 14; i++) noise(i * 0.055, 0.12, 2400 - i * 70, 0.1);
        noise(0.83, 0.26, 980, 0.3);
        break;
      case "applause":
        for (let i = 0; i < 56; i++)
          noise(Math.random() * 0.95, 0.18, 650 + Math.random() * 2200, 0.13);
        break;
    }
  } catch {
    /* El navegador puede restringir el audio. */
  }
}
