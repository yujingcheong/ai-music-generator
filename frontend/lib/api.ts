import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Types
export interface GenerationResponse {
  job_id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  message: string
}

export interface JobStatus {
  job_id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  progress: number
  result_url?: string
  error?: string
}

export interface Track {
  id: string
  title: string
  prompt?: string
  duration: number
  file_url: string
  created_at: string
  type: 'music' | 'beat' | 'voice'
}

export interface Voice {
  voice_id: string
  name: string
}

// API Functions
export async function generateMusic(params: {
  prompt: string
  duration: number
  genre?: string
  mood?: string
  instrumental?: boolean
}): Promise<GenerationResponse> {
  const { data } = await api.post('/generate/music', params)
  return data
}

export async function generateBeats(params: {
  genre: string
  bpm: number
  duration: number
  key?: string
}): Promise<GenerationResponse> {
  const { data } = await api.post('/generate/beats', params)
  return data
}

export async function getJobStatus(jobId: string): Promise<JobStatus> {
  const { data } = await api.get(`/generate/jobs/${jobId}`)
  return data
}

export async function uploadVoice(file: File): Promise<{ voice_id: string; name: string }> {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post('/voice/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function cloneVoice(params: {
  voice_id: string
  text: string
  pitch_shift?: number
}): Promise<GenerationResponse> {
  const { data } = await api.post('/voice/clone', params)
  return data
}

export async function listVoices(): Promise<{ voices: Voice[] }> {
  const { data } = await api.get('/voice/list')
  return data
}

export async function deleteVoice(voiceId: string): Promise<void> {
  await api.delete(`/voice/${voiceId}`)
}

export async function listTracks(): Promise<{ tracks: Track[]; total: number }> {
  const { data } = await api.get('/library')
  return data
}

export async function deleteTrack(trackId: string): Promise<void> {
  await api.delete(`/library/${trackId}`)
}

export function getDownloadUrl(trackId: string): string {
  return `${API_URL}/api/v1/library/download/${trackId}`
}
