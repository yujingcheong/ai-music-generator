from fastapi import APIRouter, HTTPException, BackgroundTasks
from models.schemas import (
    MusicGenerationRequest,
    BeatGenerationRequest,
    GenerationResponse,
    JobStatus,
)
from workers.celery_worker import generate_music_task, generate_beat_task
import uuid

router = APIRouter(prefix="/generate", tags=["Generation"])


@router.post("/music", response_model=GenerationResponse)
async def generate_music(request: MusicGenerationRequest):
    """
    Generate music from a text prompt.

    - **prompt**: Description of the music to generate
    - **duration**: Length in seconds (max 30)
    - **genre**: Optional genre (e.g., "rock", "jazz", "electronic")
    - **mood**: Optional mood (e.g., "happy", "sad", "energetic")
    - **instrumental**: Whether to generate instrumental only
    """
    if request.duration > 30:
        raise HTTPException(
            status_code=400,
            detail="Maximum duration is 30 seconds"
        )

    # Queue the generation task
    task = generate_music_task.delay(
        prompt=request.prompt,
        duration=request.duration,
        genre=request.genre,
        mood=request.mood,
        instrumental=request.instrumental
    )

    return GenerationResponse(
        job_id=task.id,
        status=JobStatus.PENDING,
        message="Music generation started"
    )


@router.post("/beats", response_model=GenerationResponse)
async def generate_beats(request: BeatGenerationRequest):
    """
    Generate a beat/instrumental track.

    - **genre**: Genre of the beat (e.g., "hip-hop", "trap", "lofi")
    - **bpm**: Beats per minute (60-200)
    - **duration**: Length in seconds (max 30)
    - **key**: Optional musical key (e.g., "C major", "A minor")
    """
    if request.bpm < 60 or request.bpm > 200:
        raise HTTPException(
            status_code=400,
            detail="BPM must be between 60 and 200"
        )

    if request.duration > 30:
        raise HTTPException(
            status_code=400,
            detail="Maximum duration is 30 seconds"
        )

    task = generate_beat_task.delay(
        genre=request.genre,
        bpm=request.bpm,
        duration=request.duration,
        key=request.key
    )

    return GenerationResponse(
        job_id=task.id,
        status=JobStatus.PENDING,
        message="Beat generation started"
    )


@router.get("/jobs/{job_id}")
async def get_job_status(job_id: str):
    """Get the status of a generation job."""
    from workers.celery_worker import celery_app

    task = celery_app.AsyncResult(job_id)

    if task.state == "PENDING":
        return {
            "job_id": job_id,
            "status": "pending",
            "progress": 0
        }
    elif task.state == "PROCESSING":
        return {
            "job_id": job_id,
            "status": "processing",
            "progress": task.info.get("progress", 0)
        }
    elif task.state == "SUCCESS":
        result = task.result
        return {
            "job_id": job_id,
            "status": result.get("status", "completed"),
            "progress": 100,
            "result_url": f"/api/v1/download/{result.get('job_id')}" if result.get("output_path") else None,
            "error": result.get("error")
        }
    else:
        return {
            "job_id": job_id,
            "status": "failed",
            "error": str(task.info)
        }
