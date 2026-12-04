import { promises as fs } from 'node:fs'
import path from 'node:path'

import { type GroupRelease, groupReleaseRepositories } from '@/settings/group-releases'

const outputPath = path.join(process.cwd(), 'public', 'search-data', 'group-releases.json')
const maxDescriptionLength = 240

function getDescriptionSnippet(description: string): string {
  const trimmedDescription = description.trim()
  if (trimmedDescription.length <= maxDescriptionLength) return trimmedDescription

  const snippet = trimmedDescription.slice(0, maxDescriptionLength - 1)
  const lastSpace = snippet.lastIndexOf(' ')
  return `${snippet.slice(0, lastSpace > 0 ? lastSpace : snippet.length)}…`
}

async function readRelease(
  owner: string,
  repo: string,
  fallback: Omit<GroupRelease, 'github'>
): Promise<GroupRelease> {
  const manifestUrl = `https://raw.githubusercontent.com/${owner}/${repo}/main/.github/site.json`
  const response = await fetch(manifestUrl)

  if (!response.ok) {
    console.warn(`Using configured metadata for ${owner}/${repo}: ${response.status}`)
    return {
      ...fallback,
      description: getDescriptionSnippet(fallback.description),
      github: `https://github.com/${owner}/${repo}`,
      links: fallback.links ?? [],
    }
  }

  const manifest = (await response.json()) as Partial<GroupRelease>
  if (!manifest.title || !manifest.description) {
    console.warn(`Using configured metadata for ${owner}/${repo}: incomplete .github/site.json`)
    return {
      ...fallback,
      description: getDescriptionSnippet(fallback.description),
      github: `https://github.com/${owner}/${repo}`,
      links: fallback.links ?? [],
    }
  }

  return {
    title: manifest.title,
    description: getDescriptionSnippet(manifest.description),
    github: `https://github.com/${owner}/${repo}`,
    ...(manifest.url || fallback.url ? { url: manifest.url || fallback.url } : {}),
    links: manifest.links || fallback.links || [],
  }
}

const releases = await Promise.all(
  groupReleaseRepositories.map(({ owner, repo, title, description, url, links }) =>
    readRelease(owner, repo, { title, description, url, links: links ?? [] })
  )
)

await fs.mkdir(path.dirname(outputPath), { recursive: true })
await fs.writeFile(outputPath, `${JSON.stringify(releases, null, 2)}\n`)
