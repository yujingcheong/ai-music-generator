'use client'

import { useState } from 'react'
import { Mic2, Sparkles } from 'lucide-react'
import { uploadVoice, cloneVoice, listVoices, Voice } from '@/lib/api'
import { AudioUploader } from '@/components/AudioUploader'
import { GenerationProgress } from '@/components/GenerationProgress'
import { AudioPlayer } from '@/components/AudioPlayer'
import { useQuery } from '@tanstack/react-query'

export default function VoiceClonePage() {
  const [selectedVoice, setSelectedVoice] = useState<string>('')
  const [text, setText] = useState('')
  const [pitchShift, setPitchShift] = useState(0)
  const [isUploading, setIsUploading] = useState(false)
  const [jobId, setJobId] = useState<string | null>(null)
  const [resultTrackId, setResultTrackId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)

  const { data: voicesData, refetch: refetchVoices } = useQuery({
    queryKey: ['voices'],
    queryFn: listVoices,
  })

  const handleUpload = async (file: File) => {
    setIsUploading(true)
    setError(null)

    try {
      const response = await uploadVoice(file)
      setSelectedVoice(response.voice_id)
      refetchVoices()
    } catch (err) {
      setError('Failed to upload voice sample. Please try again.')
    } finally {
      setIsUploading(false)
    }
  }

  const handleGenerate = async () => {
    if (!selectedVoice || !text.trim()) return

    setError(null)
    setResultTrackId(null)
    setIsGenerating(true)

    try {
      const response = await cloneVoice({
        voice_id: selectedVoice,
        text,
        pitch_shift: pitchShift,
      })
      setJobId(response.job_id)
    } catch (err) {
      setError('Failed to start voice cloning. Please try again.')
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
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center mx-auto mb-4">
          <Mic2 className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Voice Clone</h1>
        <p className="text-gray-400">Upload a voice sample and create new audio with that voice</p>
      </div>

      <div className="bg-dark-100 rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Step 1: Upload Voice Sample</h2>
        <AudioUploader onUpload={handleUpload} />
        {isUploading && (
          <p className="mt-2 text-sm text-primary-400">Processing voice sample...</p>
        )}

        {voicesData?.voices && voicesData.voices.length > 0 && (
          <div className="mt-4">
            <label className="block mb-2 text-sm text-gray-400">Or select existing voice</label>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full bg-dark-200 rounded-lg p-3 text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select a voice</option>
              {voicesData.voices.map((voice: Voice) => (
                <option key={voice.voice_id} value={voice.voice_id}>
                  {voice.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="bg-dark-100 rounded-2xl p-6 mb-6">
        <h2 className="font-semibold mb-4">Step 2: Enter Text</h2>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter the text you want the cloned voice to speak or sing..."
          className="w-full h-32 bg-dark-200 rounded-xl p-4 text-white placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-primary-500"
        />

        <div className="mt-4">
          <label className="block mb-2 text-sm text-gray-400">
            Pitch Shift: {pitchShift > 0 ? `+${pitchShift}` : pitchShift} semitones
          </label>
          <input
            type="range"
            min="-12"
            max="12"
            value={pitchShift}
            onChange={(e) => setPitchShift(Number(e.target.value))}
            className="w-full accent-primary-500"
          />
        </div>

        <button
          onClick={handleGenerate}
          disabled={!selectedVoice || !text.trim() || isGenerating}
          className="w-full mt-6 py-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold flex items-center justify-center gap-2 transition"
        >
          <Sparkles className="w-5 h-5" />
          Clone Voice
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
          <h2 className="text-xl font-semibold mb-4">Cloned Voice Result</h2>
          <AudioPlayer trackId={resultTrackId} title={text.slice(0, 50)} />
        </div>
      )}
    </div>
  )
}
