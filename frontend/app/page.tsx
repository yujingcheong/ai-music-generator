import Link from 'next/link'
import { Music, Mic2, Drum, Library } from 'lucide-react'

export default function Home() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <section className="text-center py-16">
        <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-400 to-purple-500 bg-clip-text text-transparent mb-4">
          AI Music Generator
        </h1>
        <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
          Create original music, clone voices, and generate beats using the power of AI.
          No musical experience required.
        </p>
      </section>

      {/* Feature Cards */}
      <section className="grid md:grid-cols-3 gap-6 mb-16">
        <FeatureCard
          href="/generate/text-to-music"
          icon={<Music className="w-8 h-8" />}
          title="Text to Music"
          description="Describe the music you want and AI will generate it for you"
          gradient="from-blue-500 to-cyan-500"
        />
        <FeatureCard
          href="/generate/voice-clone"
          icon={<Mic2 className="w-8 h-8" />}
          title="Voice Clone"
          description="Upload a voice sample and create new audio with that voice"
          gradient="from-purple-500 to-pink-500"
        />
        <FeatureCard
          href="/generate/beats"
          icon={<Drum className="w-8 h-8" />}
          title="Beat Generator"
          description="Create custom beats and instrumentals for any genre"
          gradient="from-orange-500 to-red-500"
        />
      </section>

      {/* Quick Actions */}
      <section className="bg-dark-100 rounded-2xl p-8 mb-16">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-semibold mb-2">Your Library</h2>
            <p className="text-gray-400">Access all your generated tracks</p>
          </div>
          <Link
            href="/library"
            className="flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 rounded-lg transition"
          >
            <Library className="w-5 h-5" />
            View Library
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section className="mb-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Step number={1} title="Describe or Upload">
            Enter a text description of your desired music or upload a voice sample
          </Step>
          <Step number={2} title="AI Generation">
            Our AI models process your request and generate unique audio
          </Step>
          <Step number={3} title="Download & Use">
            Listen, download, and use your generated music anywhere
          </Step>
        </div>
      </section>
    </div>
  )
}

function FeatureCard({
  href,
  icon,
  title,
  description,
  gradient,
}: {
  href: string
  icon: React.ReactNode
  title: string
  description: string
  gradient: string
}) {
  return (
    <Link href={href}>
      <div className="bg-dark-100 rounded-xl p-6 hover:bg-dark-200 transition cursor-pointer group h-full">
        <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition`}>
          {icon}
        </div>
        <h3 className="text-xl font-semibold mb-2">{title}</h3>
        <p className="text-gray-400">{description}</p>
      </div>
    </Link>
  )
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <div className="text-center">
      <div className="w-12 h-12 rounded-full bg-primary-600 flex items-center justify-center text-xl font-bold mx-auto mb-4">
        {number}
      </div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-gray-400">{children}</p>
    </div>
  )
}
