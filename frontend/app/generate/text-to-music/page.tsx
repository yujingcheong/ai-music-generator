'use client'

import { useState } from 'react'
import { Music, Sparkles } from 'lucide-react'
import { generateMusic } from '@/lib/api'
import { GenerationProgress } from '@/components/GenerationProgress'
import { AudioPlayer } from '@/components/AudioPlayer'

const genres = ['Pop', 'Rock', 'Jazz', 'Electronic', 'Classical', 'Hip-Hop', 'R&B', 'Country', 'Ambient']
const moods = ['Happy', 'Sad', 'Energetic', 'Calm', 'Dark', 'Uplifting', 'Romantic', 'Epic']

export default function TextToMusicPage() {
  const [prompt, setPrompt] = useState('')
  const [duration, setDuration] = useState(10)
  const [genre, setGenre] = useState('')
  const [mood, setMood] = useState('')
  const [instrumental, setInstrumental] = useState(false)
  const [jobId, setJobId] = useState<string | null>(null)
  const [resultTrackId, setResultTrackId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    setError(null)
    setResultTrackId(null)
    setIsGenerating(true)

    try {
      const response = await generateMusic({
        prompt,
        duration,
        genre: genre || undefined,
        mood: mood || undefined,
        instrumental,
      })
      setJobId(response.job_id)
    } catch (err) {
      setError('Failed to start generation. Please try again.')
      setIsGenerating(false)
    }
  }

  const handleComplete = (resultUrl: string) => {
    const trackId = resultUrl.split('/').pop()
    setResultTrackId(trackId || null)
    setIsGenerating(false)
    setJobId(null)
  }

  const handleError = (errorMsg: string) => {
    setError(errorMsg)
    setIsGenerating(false)
    setJobId(null)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center mx-auto mb-4">
          <Music className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Text to Music</h1>
        <p className="text-gray-400">Describe the music you want and AI will generate it</p>
      </div>

      <div className="bg-dark-100 rounded-2xl p-6 mb-6">
        <label className="block mb-2 font-medium">Describe your music</label>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A peaceful piano melody with gentle strings, perfect for meditation..."
          className="w-full h-32 bg-dark-200 rounded-xl p-4 text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
        />

        <div className="grid md:grid-cols-2 gap-4 mt-4">
          <div>
            <label className="block mb-2 text-sm text-gray-400">Genre (optional)</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full bg-dark-200 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Any genre</option>
              {genres.map((g) => (
                <option key={g} value={g.toLowerCase()}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-2 text-sm text-gray-400">Mood (optional)</label>
            <select
              value={mood}
              onChange={(e) => setMood(e.target.value)}
              className="w-full bg-dark-200 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Any mood</option>
              {moods.map((m) => (
                <option key={m} value={m.toLowerCase()}>{m}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4">
          <label className="block mb-2 text-sm text-gray-400">Duration: {duration} seconds</label>
          <input
            type="range"
            min="5"
            max="30"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full accent-primary-500"
          />
        </div>

        <label className="flex items-center gap-3 mt-4 cursor-pointer">
          <input
            type="checkbox"
            checked={instrumental}
            onChange={(e) => setInstrumental(e.target.checked)}
            className="w-5 h-5 rounded bg-dark-200 border-gray-600 text-primary-500 focus:ring-primary-500"
          />
          <span>Instrumental only (no vocals)</span>
        </label>

        <button
          onClick={handleGenerate}
          disabled={!prompt.trim() || isGenerating}
          className="w-full mt-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold flex items-center justify-center gap-2 transition"
        >
          <Sparkles className="w-5 h-5" />
          Generate Music
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {jobId && (
        <GenerationProgress
          jobId={jobId}
          onComplete={handleComplete}
          onError={handleError}
        />
      )}

      {resultTrackId && (
        <div className="mt-6">
          <h2 className="text-xl font-semibold mb-4">Generated Music</h2>
          <AudioPlayer trackId={resultTrackId} title={prompt.slice(0, 50)} />
        </div>
      )}
    </div>
  )
}
