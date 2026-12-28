import { FullSlug, resolveRelative } from "../util/path"
import { QuartzPluginData } from "../plugins/vfile"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
// @ts-ignore
import script from "./scripts/blog.inline"

// Posts and milestones in one list, newest first. `blogView` in a page's frontmatter:
// - "list": every entry by year, with filters (the Blog page).
// - "latest": the six newest entries that have a picture (the homepage).
// - A post is any file in content/blog/ with `date`, `kind` and `description`,
//   and `image` as a path under /static/ (it is also the picture for shared links).
// - A milestone is an entry under `milestones:` in content/blog/index.md.
// - `home: false` keeps a milestone out of the homepage.
// `date` is as exact as it is known: "2024", "2024-09" or "2024-09-16".
// The pattern comes from the Journal page of studiosyro.com.

interface Entry {
  date: string
  kind: string
  title: string
  note?: string
  link?: string
  image?: string
  home?: boolean
  isPost?: boolean
}

const BLOG = "blog/index"
const LATEST = 6

const GROUPS: { id: string; label: string; kinds: string[] }[] = [
  { id: "writing", label: "Writing", kinds: ["Case study", "Note"] },
  { id: "projects", label: "Projects", kinds: ["Release", "Project"] },
  { id: "recognition", label: "Recognition", kinds: ["Festival", "Award"] },
  { id: "talks", label: "Talks and press", kinds: ["Talk", "Paper", "Podcast"] },
  { id: "roles", label: "Roles", kinds: ["Role"] },
]

const MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")

function dayLabel(date: string): string {
  const [, month, day] = date.split("-")
  if (!month) return ""
  return day ? `${MONTHS[Number(month) - 1]} ${Number(day)}` : MONTHS[Number(month) - 1]
}

const groupOf = (kind: string) => GROUPS.find((group) => group.kinds.includes(kind))?.id ?? "other"

function collectEntries(allFiles: QuartzPluginData[], from: FullSlug): Entry[] {
  const index = allFiles.find((file) => file.slug === BLOG)
  const milestones = (index?.frontmatter?.milestones ?? []) as Entry[]

  const posts = allFiles
    .filter((file) => file.slug?.startsWith("blog/") && file.frontmatter?.kind)
    .map((file): Entry => {
      const fm = file.frontmatter!
      return {
        date: String(fm.date),
        kind: String(fm.kind),
        title: fm.title,
        note: fm.description,
        link: resolveRelative(from, file.slug!),
        image: fm.socialImage && `/static/${fm.socialImage}`,
        isPost: true,
      }
    })

  return [...posts, ...milestones.map((entry) => ({ ...entry, date: String(entry.date) }))].sort(
    (a, b) => b.date.padEnd(10, "-00").localeCompare(a.date.padEnd(10, "-00")),
  )
}

export default (() => {
  const Blog: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    const view = fileData.frontmatter?.blogView as string | undefined
    if (!view) return null

    const entries = collectEntries(allFiles, fileData.slug!)
    const row = (entry: Entry, date: string) => (
      <li class={entry.isPost ? "blog-entry post" : "blog-entry"} data-group={groupOf(entry.kind)}>
        <p class="blog-when">
          <span class="blog-date">{date}</span>
          <span class="blog-kind">{entry.kind}</span>
        </p>
        <div class="blog-body">
          <h3>{entry.link ? <a href={entry.link}>{entry.title}</a> : entry.title}</h3>
          {entry.note && <p>{entry.note}</p>}
        </div>
        {entry.image && (
          <img src={entry.image} alt="" loading="lazy" decoding="async" width="104" height="70" />
        )}
      </li>
    )

    if (view === "latest") {
      return (
        <section class="blog" data-view="latest" aria-labelledby="latest">
          <div class="blog-head">
            <h2 id="latest">Latest</h2>
            <a href={resolveRelative(fileData.slug!, BLOG as FullSlug)}>Full timeline</a>
          </div>
          <ol>
            {entries
              .filter((entry) => entry.image && entry.home !== false)
              .slice(0, LATEST)
              .map((entry) =>
                row(entry, `${dayLabel(entry.date)} ${entry.date.slice(0, 4)}`.trim()),
              )}
          </ol>
        </section>
      )
    }

    const years = [...new Set(entries.map((entry) => entry.date.slice(0, 4)))]
    const groups = GROUPS.filter((group) =>
      entries.some((entry) => groupOf(entry.kind) === group.id),
    )

    return (
      <div class="blog" data-view={view}>
        <div class="blog-filters" role="group" aria-label="Show">
          <button type="button" data-group="" aria-pressed="true">
            Everything
          </button>
          {groups.map((group) => (
            <button type="button" data-group={group.id} aria-pressed="false">
              {group.label}
            </button>
          ))}
        </div>
        {years.map((year) => (
          <section class="blog-year" aria-labelledby={`y${year}`}>
            <h2 id={`y${year}`}>{year}</h2>
            <ol>
              {entries
                .filter((entry) => entry.date.startsWith(year))
                .map((entry) => row(entry, dayLabel(entry.date)))}
            </ol>
          </section>
        ))}
      </div>
    )
  }

  Blog.afterDOMLoaded = script

  return Blog
}) satisfies QuartzComponentConstructor
