'use client'

import { useState } from 'react'
import { Drum, Sparkles } from 'lucide-react'
import { generateBeats } from '@/lib/api'
import { GenerationProgress } from '@/components/GenerationProgress'
import { AudioPlayer } from '@/components/AudioPlayer'

const genres = ['Hip-Hop', 'Trap', 'Lofi', 'EDM', 'House', 'Techno', 'Drum & Bass', 'Reggaeton', 'Afrobeat', 'R&B']
const keys = ['C Major', 'C Minor', 'D Major', 'D Minor', 'E Major', 'E Minor', 'F Major', 'F Minor', 'G Major', 'G Minor', 'A Major', 'A Minor', 'B Major', 'B Minor']

export default function BeatsPage() {
  const [genre, setGenre] = useState('hip-hop')
  const [bpm, setBpm] = useState(120)
  const [duration, setDuration] = useState(15)
  const [key, setKey] = useState('')
  const [jobId, setJobId] = useState<string | null>(null)
  const [resultTrackId, setResultTrackId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const handleGenerate = async () => {
    setError(null)
    setResultTrackId(null)
    setIsGenerating(true)

    try {
      const response = await generateBeats({
        genre,
        bpm,
        duration,
        key: key || undefined,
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
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center mx-auto mb-4">
          <Drum className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Beat Generator</h1>
        <p className="text-gray-400">Create custom beats and instrumentals for any genre</p>
      </div>

      <div className="bg-dark-100 rounded-2xl p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block mb-2 font-medium">Genre</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full bg-dark-200 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {genres.map((g) => (
                <option key={g} value={g.toLowerCase()}>{g}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-2 font-medium">Key (optional)</label>
            <select
              value={key}
              onChange={(e) => setKey(e.target.value)}
              className="w-full bg-dark-200 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Any key</option>
              {keys.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-6">
          <label className="block mb-2 font-medium">BPM: {bpm}</label>
          <input
            type="range"
            min="60"
            max="200"
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            className="w-full accent-primary-500"
          />
          <div className="flex justify-between text-sm text-gray-500 mt-1">
            <span>60 (Slow)</span>
            <span>130 (Medium)</span>
            <span>200 (Fast)</span>
          </div>
        </div>

        <div className="mt-6">
          <label className="block mb-2 font-medium">Duration: {duration} seconds</label>
          <input
            type="range"
            min="5"
            max="30"
            value={duration}
            onChange={(e) => setDuration(Number(e.target.value))}
            className="w-full accent-primary-500"
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={isGenerating}
          className="w-full mt-6 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold flex items-center justify-center gap-2 transition"
        >
          <Sparkles className="w-5 h-5" />
          Generate Beat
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
          <h2 className="text-xl font-semibold mb-4">Generated Beat</h2>
          <AudioPlayer trackId={resultTrackId} title={`${genre} beat - ${bpm} BPM`} />
        </div>
      )}
    </div>
  )
}
