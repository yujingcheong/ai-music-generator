# AI Music Generator

A Suno AI-like music generator with voice cloning, text-to-music, and beat generation capabilities.

## Features

- **Text-to-Music**: Generate music from text descriptions using Meta's MusicGen
- **Voice Cloning**: Upload voice samples and create new audio with cloned voices
- **Beat Generation**: Create custom beats and instrumentals for any genre
- **Library**: Manage all your generated tracks in one place

## Tech Stack

### Frontend
- Next.js 14 with TypeScript
- TailwindCSS for styling
- Wavesurfer.js for audio visualization
- React Query for state management

### Backend
- FastAPI (Python)
- Celery for background task processing
- Redis for job queue
- SQLite for metadata storage

### AI Models
- MusicGen (Meta) - Text-to-music generation
- Coqui TTS / XTTS - Voice cloning
- RVC (optional) - Voice conversion

## Getting Started

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for local development)
- Python 3.11+ (for local development)

### Quick Start with Docker

```bash
# Clone the repository
cd ai-music-generator

# Start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

### Local Development

#### Backend
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Linux/Mac
# or
.\venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Start Redis (required for Celery)
docker run -d -p 6379:6379 redis:7-alpine

# Start the API server
uvicorn main:app --reload

# In another terminal, start Celery worker
celery -A workers.celery_worker worker --loglevel=info
```

#### Frontend
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/generate/music` | Generate music from text |
| POST | `/api/v1/generate/beats` | Generate beats |
| GET | `/api/v1/generate/jobs/{job_id}` | Check job status |
| POST | `/api/v1/voice/upload` | Upload voice sample |
| POST | `/api/v1/voice/clone` | Clone voice to new audio |
| GET | `/api/v1/voice/list` | List uploaded voices |
| GET | `/api/v1/library` | List generated tracks |
| GET | `/api/v1/library/download/{track_id}` | Download track |

## Deployment (Oracle Cloud Free Tier)

The application is optimized for Oracle Cloud's free tier ARM instances:

1. Create an Ampere A1 instance (4 OCPUs, 24GB RAM)
2. Install Docker and Docker Compose
3. Clone this repository
4. Run `docker-compose up -d`
5. Configure nginx reverse proxy with SSL

### Optimizations for CPU
- Uses MusicGen-small model (300M params)
- Single Celery worker to prevent memory issues
- Queue-based processing for concurrent requests
- Model caching to reduce load times

## Project Structure

```
ai-music-generator/
├── frontend/                 # Next.js application
│   ├── app/                 # App router pages
│   ├── components/          # React components
│   └── lib/                 # API client
├── backend/                  # FastAPI application
│   ├── api/routes/          # API endpoints
│   ├── services/            # AI model wrappers
│   ├── workers/             # Celery tasks
│   └── core/                # Configuration
├── ai_models/               # Model weights (downloaded on first run)
├── docker-compose.yml
└── README.md
```

## License

MIT License
