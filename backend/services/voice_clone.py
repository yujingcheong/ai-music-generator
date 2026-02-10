import os
import shutil
import uuid
import logging
from pathlib import Path
from typing import Optional, Tuple, List
import torch
import torchaudio
import numpy as np

from core.config import settings

logger = logging.getLogger(__name__)

# Voice models registry
_voice_registry = {}


class VoiceProfile:
    """Represents a cloned voice profile."""

    def __init__(self, voice_id: str, name: str, embedding_path: Path):
        self.voice_id = voice_id
        self.name = name
        self.embedding_path = embedding_path
        self.created_at = None


def save_voice_sample(file_path: Path, original_filename: str) -> Tuple[str, Path]:
    """
    Save and process an uploaded voice sample.

    Args:
        file_path: Path to the uploaded audio file
        original_filename: Original filename

    Returns:
        Tuple of (voice_id, processed_file_path)
    """
    voice_id = str(uuid.uuid4())

    # Create voice directory
    voice_dir = settings.UPLOAD_DIR / "voices" / voice_id
    voice_dir.mkdir(parents=True, exist_ok=True)

    # Copy and convert to WAV if needed
    output_path = voice_dir / "sample.wav"

    # Load and resample audio
    waveform, sample_rate = torchaudio.load(str(file_path))

    # Convert to mono if stereo
    if waveform.shape[0] > 1:
        waveform = torch.mean(waveform, dim=0, keepdim=True)

    # Resample to 16kHz for voice processing
    if sample_rate != 16000:
        resampler = torchaudio.transforms.Resample(sample_rate, 16000)
        waveform = resampler(waveform)

    # Save processed audio
    torchaudio.save(str(output_path), waveform, 16000)

    # Register voice
    _voice_registry[voice_id] = VoiceProfile(
        voice_id=voice_id,
        name=original_filename,
        embedding_path=voice_dir / "embedding.pt"
    )

    logger.info(f"Voice sample saved: {voice_id}")
    return voice_id, output_path


def extract_voice_embedding(voice_id: str) -> Path:
    """
    Extract voice embedding from a voice sample for cloning.

    This uses a speaker encoder to create a voice embedding that can
    be used for voice conversion.
    """
    if voice_id not in _voice_registry:
        raise ValueError(f"Voice ID not found: {voice_id}")

    voice_profile = _voice_registry[voice_id]
    voice_dir = settings.UPLOAD_DIR / "voices" / voice_id
    sample_path = voice_dir / "sample.wav"

    # Load audio
    waveform, sample_rate = torchaudio.load(str(sample_path))

    # For now, we'll create a simple embedding placeholder
    # In production, this would use a speaker encoder like Resemblyzer
    # or a model like ECAPA-TDNN

    # Compute basic audio features as embedding placeholder
    # This is simplified - real implementation would use a proper speaker encoder
    mel_spec = torchaudio.transforms.MelSpectrogram(
        sample_rate=sample_rate,
        n_mels=80,
        n_fft=1024,
        hop_length=256
    )(waveform)

    # Mean pooling over time
    embedding = torch.mean(mel_spec, dim=2)

    # Save embedding
    embedding_path = voice_profile.embedding_path
    torch.save(embedding, str(embedding_path))

    logger.info(f"Voice embedding extracted for: {voice_id}")
    return embedding_path


def clone_voice_to_audio(
    voice_id: str,
    text: str,
    pitch_shift: int = 0
) -> Tuple[str, Path]:
    """
    Clone a voice to speak/sing the given text.

    This is a simplified implementation. A full implementation would use:
    - RVC (Retrieval-based Voice Conversion)
    - SVC (Singing Voice Conversion)
    - Or Coqui TTS with voice cloning

    Args:
        voice_id: ID of the voice profile to use
        text: Text to speak/sing
        pitch_shift: Semitones to shift pitch (-12 to 12)

    Returns:
        Tuple of (job_id, output_path)
    """
    if voice_id not in _voice_registry:
        raise ValueError(f"Voice ID not found: {voice_id}")

    job_id = str(uuid.uuid4())
    output_path = settings.OUTPUT_DIR / f"{job_id}.wav"

    # For a basic implementation, we'll use Coqui TTS
    # which supports voice cloning
    try:
        from TTS.api import TTS

        voice_dir = settings.UPLOAD_DIR / "voices" / voice_id
        speaker_wav = str(voice_dir / "sample.wav")

        # Use XTTS model for voice cloning
        tts = TTS("tts_models/multilingual/multi-dataset/xtts_v2")

        tts.tts_to_file(
            text=text,
            speaker_wav=speaker_wav,
            language="en",
            file_path=str(output_path)
        )

        # Apply pitch shift if requested
        if pitch_shift != 0:
            apply_pitch_shift(output_path, pitch_shift)

    except ImportError:
        logger.warning("TTS not available, using placeholder")
        # Create a placeholder silent audio
        silence = torch.zeros(1, 16000 * 3)  # 3 seconds of silence
        torchaudio.save(str(output_path), silence, 16000)

    logger.info(f"Voice cloned to: {output_path}")
    return job_id, output_path


def apply_pitch_shift(file_path: Path, semitones: int) -> None:
    """Apply pitch shifting to an audio file."""
    import librosa
    import soundfile as sf

    # Load audio
    y, sr = librosa.load(str(file_path), sr=None)

    # Apply pitch shift
    y_shifted = librosa.effects.pitch_shift(y, sr=sr, n_steps=semitones)

    # Save back
    sf.write(str(file_path), y_shifted, sr)


def list_voices() -> List[dict]:
    """List all registered voice profiles."""
    return [
        {
            "voice_id": v.voice_id,
            "name": v.name,
        }
        for v in _voice_registry.values()
    ]


def delete_voice(voice_id: str) -> bool:
    """Delete a voice profile."""
    if voice_id not in _voice_registry:
        return False

    voice_dir = settings.UPLOAD_DIR / "voices" / voice_id
    if voice_dir.exists():
        shutil.rmtree(voice_dir)

    del _voice_registry[voice_id]
    return True
