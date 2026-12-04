import { Card } from '@/components/markdown/card'
import groupReleases from '@/public/search-data/group-releases.json'

export default function GroupReleasesPage() {
  return (
    <section className="mx-auto max-w-7xl space-y-10 px-2 py-14 sm:px-5 sm:py-20">
      <header className="max-w-3xl space-y-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Ressources</p>
        <h1 className="text-4xl font-bold sm:text-6xl">Tools and products from our group</h1>
        <p className="text-lg text-muted-foreground">
          Software and other public releases developed by the AI4Health@DAISY team.
        </p>
      </header>
      <div className="grid gap-6 md:grid-cols-2">
        {groupReleases.map((release) => (
          <div key={release.github}>
            <Card
              description={release.description}
              external
              href={release.url}
              title={release.title}
            />
            <a
              className="mt-3 mr-4 inline-block text-sm font-semibold text-primary underline"
              href={release.github}
              rel="noopener noreferrer"
              target="_blank"
            >
              View source on GitHub
            </a>
            {release.links.map((link) => (
              <a
                className="mt-3 mr-4 inline-block text-sm font-semibold text-primary underline"
                href={link.url}
                key={link.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                {link.label}
              </a>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
