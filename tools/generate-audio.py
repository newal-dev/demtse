#!/usr/bin/env python3
# Usage: node tools/export-lines.mjs lines.json && python tools/generate-audio.py lines.json public/audio/am work/
# Needs about 3 GB of disk for the model and roughly a minute per line on a 4-core CPU (much faster on a GPU).
# Put a reference clip of the chosen voice at work/ref.wav (it must say REF_TEXT), or let the script pick one.
# Generate Demtse's Amharic clips with OmniVoice Amharic (Apache-2.0), one consistent voice.
import json, sys, os, time, subprocess
import numpy as np, torch, soundfile as sf
from omnivoice import OmniVoice, OmniVoiceGenerationConfig

lines_path, out_dir, work = sys.argv[1], sys.argv[2], sys.argv[3]
lines = json.load(open(lines_path, encoding='utf-8'))
os.makedirs(out_dir, exist_ok=True)
cfg = OmniVoiceGenerationConfig(num_step=32, guidance_scale=2.0)
torch.set_num_threads(4)
m = OmniVoice.from_pretrained("gheero-Leyu/amharic-omnivoice-tts", device_map="cpu", dtype=torch.float32)

def f0_median(x, sr=24000):
    # pYIN pitch tracking (robust to octave errors). A woman's speaking voice is usually 165-255 Hz.
    import librosa
    y = librosa.resample(np.asarray(x, dtype=np.float32), orig_sr=sr, target_sr=16000)
    f0, voiced, _ = librosa.pyin(y, fmin=70, fmax=400, sr=16000)
    v = f0[voiced]
    return float(np.nanmedian(v)) if v.size else 0.0

REF_TEXT = "ብቻሽን አይደለሽም። ጥፋቱ ያንቺ አይደለም።"
ref_wav = os.path.join(work, 'ref.wav')
if not os.path.exists(ref_wav):
    best = None
    for seed in range(8):
        torch.manual_seed(seed)
        a = m.generate(text=REF_TEXT, language="Amharic", generation_config=cfg)[0]
        f0 = f0_median(np.asarray(a))
        print(f"seed {seed} f0 {f0:.0f} Hz", flush=True)
        if 170 <= f0 <= 260 and (best is None or abs(f0-210) < abs(best[1]-210)): best = (a, f0, seed)
        if best and abs(best[1]-210) < 25: break
    if best is None: raise SystemExit("no female-range reference found")
    sf.write(ref_wav, np.asarray(best[0]), 24000); print("reference seed", best[2], "f0", round(best[1]), flush=True)
prompt = m.create_voice_clone_prompt(ref_audio=ref_wav, ref_text=REF_TEXT)

for key, text in lines.items():
    mp3 = os.path.join(out_dir, f"{key}.mp3")
    if os.path.exists(mp3): continue
    t = time.time()
    # Keep every clip in the same woman's voice: retry with another seed if the pitch drifts.
    for attempt in range(4):
        torch.manual_seed(1234 + attempt)
        a = m.generate(text=text, language="Amharic", voice_clone_prompt=prompt, generation_config=cfg)[0]
        pitch = f0_median(np.asarray(a))
        if pitch >= 160 or len(text) < 6: break
        print(f"  {key}: pitch {pitch:.0f} Hz, retrying", flush=True)
    wav = os.path.join(work, f"{key}.wav"); sf.write(wav, np.asarray(a), 24000)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", wav, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,loudnorm=I=-18:TP=-2",
                    "-ac", "1", "-ar", "24000", "-b:a", "48k", mp3], check=True)
    print(f"{key} {time.time()-t:.0f}s f0={pitch:.0f}", flush=True)
json.dump({"keys": sorted(k[:-4] for k in os.listdir(out_dir) if k.endswith('.mp3')), "model": "gheero-Leyu/amharic-omnivoice-tts", "license": "Apache-2.0"},
          open(os.path.join(out_dir, 'manifest.json'), 'w'), indent=1)
print("done", flush=True)
