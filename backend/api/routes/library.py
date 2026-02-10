from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from pathlib import Path
import os

from core.config import settings
from models.schemas import LibraryResponse, TrackInfo
from services.audio_utils import get_audio_info

router = APIRouter(prefix="/library", tags=["Library"])


@router.get("", response_model=LibraryResponse)
async def list_tracks():
    """List all generated tracks in the library."""
    tracks = []

    output_dir = settings.OUTPUT_DIR
    if output_dir.exists():
        for file_path in output_dir.glob("*.wav"):
            try:
                info = get_audio_info(file_path)
                track = TrackInfo(
                    id=file_path.stem,
                    title=file_path.stem[:8] + "...",
                    prompt=None,
                    duration=info["duration"],
                    file_url=f"/api/v1/download/{file_path.stem}",
                    created_at=os.path.getctime(file_path),
                    type="music"
                )
                tracks.append(track)
            except Exception:
                continue

    # Sort by creation time (newest first)
    tracks.sort(key=lambda x: x.created_at, reverse=True)

    return LibraryResponse(tracks=tracks, total=len(tracks))


@router.get("/download/{track_id}")
async def download_track(track_id: str):
    """Download a generated track."""
    file_path = settings.OUTPUT_DIR / f"{track_id}.wav"

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Track not found"
        )

    return FileResponse(
        path=file_path,
        media_type="audio/wav",
        filename=f"{track_id}.wav"
    )


@router.delete("/{track_id}")
async def delete_track(track_id: str):
    """Delete a track from the library."""
    file_path = settings.OUTPUT_DIR / f"{track_id}.wav"

    if not file_path.exists():
        raise HTTPException(
            status_code=404,
            detail="Track not found"
        )

    file_path.unlink()

    return {"message": "Track deleted successfully"}
