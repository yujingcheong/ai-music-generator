import torch
import torchaudio
from pathlib import Path
from typing import Optional, Tuple
import uuid
import logging
from core.config import settings

logger = logging.getLogger(__name__)

# Global model cache
_musicgen_model = None
_musicgen_processor = None


def get_device() -> str:
    """Get the best available device for inference."""
    if torch.cuda.is_available():
        return "cuda"
    elif hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
        return "mps"
    return "cpu"


def load_musicgen_model():
    """Load MusicGen model lazily and cache it."""
    global _musicgen_model, _musicgen_processor

    if _musicgen_model is None:
        logger.info(f"Loading MusicGen model: {settings.MUSICGEN_MODEL}")
        from transformers import AutoProcessor, MusicgenForConditionalGeneration

        _musicgen_processor = AutoProcessor.from_pretrained(settings.MUSICGEN_MODEL)
        _musicgen_model = MusicgenForConditionalGeneration.from_pretrained(
            settings.MUSICGEN_MODEL
        )
        _musicgen_model = _musicgen_model.to(get_device())
        logger.info("MusicGen model loaded successfully")

    return _musicgen_model, _musicgen_processor


def generate_music(
    prompt: str,
    duration: int = 10,
    genre: Optional[str] = None,
    mood: Optional[str] = None,
    instrumental: bool = False,
) -> Tuple[str, Path]:
    """
    Generate music from text prompt using MusicGen.

    Args:
        prompt: Text description of the music to generate
        duration: Duration in seconds (max 30)
        genre: Optional genre to add to prompt
        mood: Optional mood to add to prompt
        instrumental: Whether to generate instrumental only

    Returns:
        Tuple of (job_id, output_path)
    """
    model, processor = load_musicgen_model()

    # Build enhanced prompt
    enhanced_prompt = prompt
    if genre:
        enhanced_prompt = f"{genre} style, {enhanced_prompt}"
    if mood:
        enhanced_prompt = f"{mood} mood, {enhanced_prompt}"
    if instrumental:
        enhanced_prompt = f"instrumental, no vocals, {enhanced_prompt}"

    logger.info(f"Generating music with prompt: {enhanced_prompt}")

    # Calculate max new tokens based on duration
    # MusicGen generates at ~50 tokens per second of audio
    tokens_per_second = 50
    max_new_tokens = min(duration, settings.MAX_GENERATION_DURATION) * tokens_per_second

    # Prepare inputs
    inputs = processor(
        text=[enhanced_prompt],
        padding=True,
        return_tensors="pt",
    ).to(get_device())

    # Generate audio
    with torch.no_grad():
        audio_values = model.generate(
            **inputs,
            max_new_tokens=max_new_tokens,
            do_sample=True,
        )

    # Save output
    job_id = str(uuid.uuid4())
    output_path = settings.OUTPUT_DIR / f"{job_id}.wav"

    # audio_values shape: (batch, channels, samples)
    # MusicGen outputs at 32kHz
    sampling_rate = model.config.audio_encoder.sampling_rate
    audio_data = audio_values[0].cpu()

    # Ensure 2D tensor for torchaudio (channels, samples)
    if audio_data.dim() == 1:
        audio_data = audio_data.unsqueeze(0)

    torchaudio.save(
        str(output_path),
        audio_data,
        sample_rate=sampling_rate
    )

    logger.info(f"Music generated and saved to: {output_path}")
    return job_id, output_path


def generate_beat(
    genre: str = "hip-hop",
    bpm: int = 120,
    duration: int = 15,
    key: Optional[str] = None,
) -> Tuple[str, Path]:
    """
    Generate a beat/instrumental track.

    Args:
        genre: Musical genre for the beat
        bpm: Beats per minute
        duration: Duration in seconds
        key: Musical key (e.g., "C major", "A minor")

    Returns:
        Tuple of (job_id, output_path)
    """
    # Build beat-specific prompt
    prompt_parts = [
        f"{genre} beat",
        f"{bpm} bpm",
        "instrumental",
        "drum pattern",
        "bass line",
    ]

    if key:
        prompt_parts.append(f"in {key}")

    prompt = ", ".join(prompt_parts)

    return generate_music(
        prompt=prompt,
        duration=duration,
        instrumental=True
    )


def get_audio_duration(file_path: Path) -> float:
    """Get the duration of an audio file in seconds."""
    info = torchaudio.info(str(file_path))
    return info.num_frames / info.sample_rate
