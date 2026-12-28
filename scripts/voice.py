"""Optional local Russian voice-design audition. No automatic downloads."""
import argparse
from pathlib import Path
import torch
import soundfile as sf
from qwen_tts import Qwen3TTSModel
styles = {
    "01": "Native Russian young adult man. Very angry. He starts shouting in disbelief and explodes into a loud furious scream at the end. Fast, expressive, rough and raw, strained voice cracking with rage.",
    "02": "Native Russian young adult male. Soft, weary, low voice. He sighs in bitter disappointment on the first word, then speaks quietly with a dejected falling intonation, genuinely crushed."
}
p = argparse.ArgumentParser()
p.add_argument("model", type=Path)
p.add_argument("hero", choices=styles)
p.add_argument("text")
p.add_argument("output", type=Path)
p.add_argument("--style")
a = p.parse_args()
if a.output.exists() or not (a.model / "config.json").is_file():
    p.error("Supply a local model directory and an unused WAV filename")
a.output.parent.mkdir(exist_ok=True, parents=True)
model = Qwen3TTSModel.from_pretrained(str(a.model.resolve()), device_map="cpu", dtype=torch.float32, attn_implementation="sdpa")
with torch.inference_mode():
    wav, rate = model.generate_voice_design(text=a.text, language="Russian", instruct=a.style or styles[a.hero])
sf.write(str(a.output), wav[0], rate)

