import os
from pathlib import Path
from typing import Optional
import librosa
import soundfile as sf
import numpy as np
from pydub import AudioSegment

from core.config import settings


def convert_to_wav(input_path: Path, output_path: Optional[Path] = None) -> Path:
    """Convert any audio format to WAV."""
    if output_path is None:
        output_path = input_path.with_suffix(".wav")

    audio = AudioSegment.from_file(str(input_path))
    audio.export(str(output_path), format="wav")
    return output_path


def normalize_audio(file_path: Path, target_db: float = -20.0) -> None:
    """Normalize audio to a target dB level."""
    y, sr = librosa.load(str(file_path), sr=None)

    # Calculate current RMS
    rms = np.sqrt(np.mean(y**2))
    current_db = 20 * np.log10(rms + 1e-10)

    # Calculate gain needed
    gain_db = target_db - current_db
    gain = 10 ** (gain_db / 20)

    # Apply gain
    y_normalized = y * gain

    # Clip to prevent distortion
    y_normalized = np.clip(y_normalized, -1.0, 1.0)

    sf.write(str(file_path), y_normalized, sr)


def trim_silence(file_path: Path, threshold_db: float = -40.0) -> None:
    """Trim silence from beginning and end of audio."""
    y, sr = librosa.load(str(file_path), sr=None)

    # Trim silence
    y_trimmed, _ = librosa.effects.trim(y, top_db=abs(threshold_db))

    sf.write(str(file_path), y_trimmed, sr)


def get_audio_info(file_path: Path) -> dict:
    """Get information about an audio file."""
    y, sr = librosa.load(str(file_path), sr=None)
    duration = librosa.get_duration(y=y, sr=sr)

    return {
        "duration": duration,
        "sample_rate": sr,
        "channels": 1 if len(y.shape) == 1 else y.shape[0],
        "samples": len(y) if len(y.shape) == 1 else y.shape[1],
    }


def mix_audio(
    files: list[Path],
    output_path: Path,
    volumes: Optional[list[float]] = None
) -> Path:
    """Mix multiple audio files together."""
    if volumes is None:
        volumes = [1.0] * len(files)

    if len(files) != len(volumes):
        raise ValueError("Number of files must match number of volumes")

    # Load first file as base
    base_audio = AudioSegment.from_file(str(files[0]))
    base_audio = base_audio + (20 * np.log10(volumes[0]))

    # Mix remaining files
    for file_path, volume in zip(files[1:], volumes[1:]):
        audio = AudioSegment.from_file(str(file_path))
        audio = audio + (20 * np.log10(volume))

        # Overlay (mix)
        if len(audio) > len(base_audio):
            base_audio = base_audio + AudioSegment.silent(duration=len(audio) - len(base_audio))
        base_audio = base_audio.overlay(audio)

    base_audio.export(str(output_path), format="wav")
    return output_path


def add_effects(
    file_path: Path,
    reverb: float = 0.0,
    echo: float = 0.0,
) -> None:
    """Add audio effects to a file."""
    y, sr = librosa.load(str(file_path), sr=None)

    # Simple reverb (convolution with exponential decay)
    if reverb > 0:
        reverb_length = int(sr * 0.5 * reverb)
        impulse = np.exp(-np.linspace(0, 5, reverb_length))
        y = np.convolve(y, impulse, mode='same')
        y = y / np.max(np.abs(y))  # Normalize

    # Simple echo
    if echo > 0:
        delay_samples = int(sr * 0.3)  # 300ms delay
        echo_signal = np.zeros_like(y)
        echo_signal[delay_samples:] = y[:-delay_samples] * echo
        y = y + echo_signal
        y = y / np.max(np.abs(y))  # Normalize

    sf.write(str(file_path), y, sr)
