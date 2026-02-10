'use client'

import { Library, Music } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listTracks, deleteTrack, Track } from '@/lib/api'
import { AudioPlayer } from '@/components/AudioPlayer'

export default function LibraryPage() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['tracks'],
    queryFn: listTracks,
  })

  const deleteMutation = useMutation({
    mutationFn: deleteTrack,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracks'] })
    },
  })

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-purple-500 flex items-center justify-center mx-auto mb-4">
          <Library className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-bold mb-2">Your Library</h1>
        <p className="text-gray-400">All your generated music in one place</p>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Loading your library...</p>
        </div>
      ) : data?.tracks && data.tracks.length > 0 ? (
        <div className="space-y-4">
          {data.tracks.map((track: Track) => (
            <AudioPlayer
              key={track.id}
              trackId={track.id}
              title={track.title}
              onDelete={() => deleteMutation.mutate(track.id)}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-dark-100 rounded-2xl">
          <Music className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">No tracks yet</h2>
          <p className="text-gray-400 mb-6">
            Start creating music to see it here
          </p>
          <a
            href="/generate/text-to-music"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 rounded-lg transition"
          >
            Create your first track
          </a>
        </div>
      )}
    </div>
  )
}
