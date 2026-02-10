from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum


class JobStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class MusicGenerationRequest(BaseModel):
    prompt: str
    duration: int = 10  # seconds (max 30)
    genre: Optional[str] = None
    mood: Optional[str] = None
    instrumental: bool = False


class BeatGenerationRequest(BaseModel):
    genre: str = "hip-hop"
    bpm: int = 120
    duration: int = 15
    key: Optional[str] = None


class VoiceCloneRequest(BaseModel):
    voice_id: str
    text: str
    pitch_shift: int = 0


class GenerationResponse(BaseModel):
    job_id: str
    status: JobStatus
    message: str


class JobStatusResponse(BaseModel):
    job_id: str
    status: JobStatus
    progress: int = 0
    result_url: Optional[str] = None
    error: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None


class TrackInfo(BaseModel):
    id: str
    title: str
    prompt: Optional[str] = None
    duration: float
    file_url: str
    created_at: datetime
    type: str  # "music", "beat", "voice"


class LibraryResponse(BaseModel):
    tracks: List[TrackInfo]
    total: int
