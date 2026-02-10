'use client'

import { useEffect, useState } from 'react'
import { Loader2, CheckCircle, XCircle } from 'lucide-react'
import { getJobStatus, JobStatus } from '@/lib/api'

interface GenerationProgressProps {
  jobId: string
  onComplete: (resultUrl: string) => void
  onError: (error: string) => void
}

export function GenerationProgress({ jobId, onComplete, onError }: GenerationProgressProps) {
  const [status, setStatus] = useState<JobStatus | null>(null)
  const [polling, setPolling] = useState(true)

  useEffect(() => {
    if (!polling) return

    const pollStatus = async () => {
      try {
        const result = await getJobStatus(jobId)
        setStatus(result)

        if (result.status === 'completed' && result.result_url) {
          setPolling(false)
          onComplete(result.result_url)
        } else if (result.status === 'failed') {
          setPolling(false)
          onError(result.error || 'Generation failed')
        }
      } catch (err) {
        console.error('Error polling status:', err)
      }
    }

    pollStatus()
    const interval = setInterval(pollStatus, 2000)

    return () => clearInterval(interval)
  }, [jobId, polling, onComplete, onError])

  const getStatusIcon = () => {
    switch (status?.status) {
      case 'completed':
        return <CheckCircle className="w-6 h-6 text-green-400" />
      case 'failed':
        return <XCircle className="w-6 h-6 text-red-400" />
      default:
        return <Loader2 className="w-6 h-6 text-primary-400 animate-spin" />
    }
  }

  const getStatusText = () => {
    switch (status?.status) {
      case 'pending':
        return 'Waiting in queue...'
      case 'processing':
        return `Generating... ${status.progress}%`
      case 'completed':
        return 'Generation complete!'
      case 'failed':
        return 'Generation failed'
      default:
        return 'Starting...'
    }
  }

  return (
    <div className="bg-dark-100 rounded-xl p-6">
      <div className="flex items-center gap-4">
        {getStatusIcon()}
        <div className="flex-1">
          <p className="font-medium">{getStatusText()}</p>
          {status?.status === 'processing' && (
            <div className="mt-2 h-2 bg-gray-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-500 transition-all duration-300"
                style={{ width: `${status.progress}%` }}
              />
            </div>
          )}
          {status?.error && (
            <p className="mt-2 text-sm text-red-400">{status.error}</p>
          )}
        </div>
      </div>
    </div>
  )
}
