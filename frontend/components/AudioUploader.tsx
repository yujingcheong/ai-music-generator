'use client'

import { useCallback, useState } from 'react'
import { Upload, X, FileAudio } from 'lucide-react'

interface AudioUploaderProps {
  onUpload: (file: File) => void
  accept?: string
  maxSize?: number // in MB
}

export function AudioUploader({
  onUpload,
  accept = '.wav,.mp3,.flac,.ogg,.m4a',
  maxSize = 50,
}: AudioUploaderProps) {
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleFile = useCallback((file: File) => {
    setError(null)

    // Validate file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`File size must be less than ${maxSize}MB`)
      return
    }

    // Validate file type
    const validTypes = ['audio/wav', 'audio/mpeg', 'audio/mp3', 'audio/flac', 'audio/ogg', 'audio/x-m4a', 'audio/mp4']
    if (!validTypes.some(type => file.type.includes(type.split('/')[1]))) {
      setError('Invalid file type. Please upload an audio file.')
      return
    }

    setSelectedFile(file)
    onUpload(file)
  }, [maxSize, onUpload])

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [handleFile])

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }, [handleFile])

  const clearFile = useCallback(() => {
    setSelectedFile(null)
    setError(null)
  }, [])

  return (
    <div className="w-full">
      {selectedFile ? (
        <div className="bg-dark-100 rounded-xl p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-primary-600/20 flex items-center justify-center">
            <FileAudio className="w-6 h-6 text-primary-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium truncate">{selectedFile.name}</p>
            <p className="text-sm text-gray-400">
              {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
            </p>
          </div>
          <button
            onClick={clearFile}
            className="w-8 h-8 rounded-full bg-gray-700 hover:bg-gray-600 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <label
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`
            flex flex-col items-center justify-center w-full h-40
            border-2 border-dashed rounded-xl cursor-pointer
            transition-colors
            ${dragActive
              ? 'border-primary-500 bg-primary-500/10'
              : 'border-gray-600 hover:border-gray-500 bg-dark-100'
            }
          `}
        >
          <Upload className="w-10 h-10 text-gray-400 mb-3" />
          <p className="text-gray-400 text-center">
            <span className="text-primary-400">Click to upload</span> or drag and drop
          </p>
          <p className="text-sm text-gray-500 mt-1">
            WAV, MP3, FLAC, OGG (max {maxSize}MB)
          </p>
          <input
            type="file"
            accept={accept}
            onChange={handleChange}
            className="hidden"
          />
        </label>
      )}

      {error && (
        <p className="mt-2 text-sm text-red-400">{error}</p>
      )}
    </div>
  )
}
