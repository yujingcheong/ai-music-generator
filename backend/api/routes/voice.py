from fastapi import APIRouter, HTTPException, UploadFile, File
from pathlib import Path
import tempfile
import shutil

from models.schemas import VoiceCloneRequest, GenerationResponse, JobStatus
from services.voice_clone import (
    save_voice_sample,
    extract_voice_embedding,
    list_voices,
    delete_voice,
)
from workers.celery_worker import clone_voice_task
from core.config import settings

router = APIRouter(prefix="/voice", tags=["Voice Cloning"])


@router.post("/upload")
async def upload_voice_sample(file: UploadFile = File(...)):
    """
    Upload a voice sample for cloning.

    Supported formats: WAV, MP3, FLAC, OGG
    Recommended: 10-30 seconds of clear speech
    """
    # Validate file type
    allowed_extensions = {".wav", ".mp3", ".flac", ".ogg", ".m4a"}
    file_ext = Path(file.filename).suffix.lower()

    if file_ext not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format. Allowed: {', '.join(allowed_extensions)}"
        )

    # Save to temporary file
    with tempfile.NamedTemporaryFile(delete=False, suffix=file_ext) as tmp:
        shutil.copyfileobj(file.file, tmp)
        tmp_path = Path(tmp.name)

    try:
        # Process and save voice sample
        voice_id, processed_path = save_voice_sample(tmp_path, file.filename)

        # Extract voice embedding for cloning
        extract_voice_embedding(voice_id)

        return {
            "voice_id": voice_id,
            "name": file.filename,
            "message": "Voice sample uploaded and processed successfully"
        }
    finally:
        # Clean up temp file
        tmp_path.unlink(missing_ok=True)


@router.post("/clone", response_model=GenerationResponse)
async def clone_voice(request: VoiceCloneRequest):
    """
    Clone a voice to speak/sing the given text.

    - **voice_id**: ID of the uploaded voice sample
    - **text**: Text for the voice to speak/sing
    - **pitch_shift**: Semitones to shift pitch (-12 to 12)
    """
    if request.pitch_shift < -12 or request.pitch_shift > 12:
        raise HTTPException(
            status_code=400,
            detail="Pitch shift must be between -12 and 12 semitones"
        )

    # Queue the cloning task
    task = clone_voice_task.delay(
        voice_id=request.voice_id,
        text=request.text,
        pitch_shift=request.pitch_shift
    )

    return GenerationResponse(
        job_id=task.id,
        status=JobStatus.PENDING,
        message="Voice cloning started"
    )


@router.get("/list")
async def get_voices():
    """List all uploaded voice samples."""
    voices = list_voices()
    return {"voices": voices}


@router.delete("/{voice_id}")
async def remove_voice(voice_id: str):
    """Delete an uploaded voice sample."""
    success = delete_voice(voice_id)

    if not success:
        raise HTTPException(
            status_code=404,
            detail="Voice not found"
        )

    return {"message": "Voice deleted successfully"}
