from celery import Celery
from core.config import settings

celery_app = Celery(
    "music_generator",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=600,  # 10 minutes max per task
)


@celery_app.task(bind=True)
def generate_music_task(self, prompt: str, duration: int, genre: str = None,
                        mood: str = None, instrumental: bool = False):
    """Background task for music generation."""
    from services.musicgen import generate_music

    self.update_state(state="PROCESSING", meta={"progress": 10})

    try:
        job_id, output_path = generate_music(
            prompt=prompt,
            duration=duration,
            genre=genre,
            mood=mood,
            instrumental=instrumental
        )

        self.update_state(state="PROCESSING", meta={"progress": 100})

        return {
            "job_id": job_id,
            "output_path": str(output_path),
            "status": "completed"
        }
    except Exception as e:
        return {
            "status": "failed",
            "error": str(e)
        }


@celery_app.task(bind=True)
def generate_beat_task(self, genre: str, bpm: int, duration: int, key: str = None):
    """Background task for beat generation."""
    from services.musicgen import generate_beat

    self.update_state(state="PROCESSING", meta={"progress": 10})

    try:
        job_id, output_path = generate_beat(
            genre=genre,
            bpm=bpm,
            duration=duration,
            key=key
        )

        return {
            "job_id": job_id,
            "output_path": str(output_path),
            "status": "completed"
        }
    except Exception as e:
        return {
            "status": "failed",
            "error": str(e)
        }


@celery_app.task(bind=True)
def clone_voice_task(self, voice_id: str, text: str, pitch_shift: int = 0):
    """Background task for voice cloning."""
    from services.voice_clone import clone_voice_to_audio

    self.update_state(state="PROCESSING", meta={"progress": 10})

    try:
        job_id, output_path = clone_voice_to_audio(
            voice_id=voice_id,
            text=text,
            pitch_shift=pitch_shift
        )

        return {
            "job_id": job_id,
            "output_path": str(output_path),
            "status": "completed"
        }
    except Exception as e:
        return {
            "status": "failed",
            "error": str(e)
        }
