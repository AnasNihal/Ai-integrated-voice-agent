import io

import librosa
import numpy as np
import soundfile as sf
from pydub import AudioSegment
from pydub.effects import normalize
from scipy.signal import fftconvolve


def apply_effects(
    mp3_bytes: bytes,
    pitch_shift: int,
    speed_factor: float,
    reverb: bool,
    echo: bool,
) -> bytes:
    audio_seg = AudioSegment.from_mp3(io.BytesIO(mp3_bytes))
    audio_seg = audio_seg.set_channels(1).set_frame_rate(22050)
    samples = np.array(audio_seg.get_array_of_samples(), dtype=np.float32) / 32768.0
    sr = 22050

    if pitch_shift != 0:
        samples = librosa.effects.pitch_shift(samples, sr=sr, n_steps=pitch_shift)

    if speed_factor != 1.0:
        samples = librosa.effects.time_stretch(samples, rate=speed_factor)

    if reverb:
        reverb_len = int(sr * 0.3)
        decay = np.exp(-np.linspace(0, 5, reverb_len))
        impulse = np.random.default_rng(42).normal(0, 1, reverb_len) * decay
        impulse = impulse / max(np.max(np.abs(impulse)), 1e-6) * 0.3
        reverb_signal = fftconvolve(samples, impulse)[: len(samples)]
        samples = np.clip(samples + reverb_signal * 0.4, -1.0, 1.0)

    if echo:
        delay_samples = int(sr * 0.15)
        echo_signal = np.zeros_like(samples)
        echo_signal[delay_samples:] = samples[:-delay_samples] * 0.35
        samples = np.clip(samples + echo_signal, -1.0, 1.0)

    samples_int16 = (samples * 32767).astype(np.int16)
    wav_buffer = io.BytesIO()
    sf.write(wav_buffer, samples_int16, sr, format="WAV", subtype="PCM_16")
    wav_buffer.seek(0)

    wav_seg = normalize(AudioSegment.from_wav(wav_buffer))
    mp3_buffer = io.BytesIO()
    wav_seg.export(mp3_buffer, format="mp3", bitrate="128k")
    return mp3_buffer.getvalue()
