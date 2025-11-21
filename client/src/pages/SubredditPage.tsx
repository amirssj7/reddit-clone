import { useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function SubredditPage() {
  const { slug } = useParams<{ slug: string }>()

  return (
    <div className="space-y-6">
      <header className="rounded-lg border bg-card p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">Community</p>
        <h1 className="text-3xl font-bold tracking-tight">r/{slug}</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          This is a placeholder description. Connect your backend to render real subreddit details.
        </p>
        <Button className="mt-4">Join</Button>
      </header>
      <section className="rounded-lg border bg-card p-6 shadow-sm">
        <p className="text-muted-foreground">
          Posts for this community will appear here once the API is connected.
        </p>
      </section>
    </div>
  )
}


