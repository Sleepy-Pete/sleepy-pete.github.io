import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import { FileTrieNode } from "./quartz/util/fileTrie"

// Explorer order: Productions first, then the remaining folders alphabetically,
// then files alphabetically.
const explorerSortFn = (a: FileTrieNode, b: FileTrieNode) => {
  const folderOrder = ["productions"]

  if (a.isFolder && b.isFolder) {
    const aIndex = folderOrder.indexOf(a.slugSegment.toLowerCase())
    const bIndex = folderOrder.indexOf(b.slugSegment.toLowerCase())

    if (aIndex !== -1 && bIndex !== -1) {
      return aIndex - bIndex
    }
    if (aIndex !== -1) return -1
    if (bIndex !== -1) return 1
  }

  if ((!a.isFolder && !b.isFolder) || (a.isFolder && b.isFolder)) {
    return a.displayName.localeCompare(b.displayName, undefined, {
      numeric: true,
      sensitivity: "base",
    })
  }

  return !a.isFolder && b.isFolder ? 1 : -1
}

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [Component.Navigation()],
  afterBody: [
    // Hashtags close the page. Folder and tag listings do not show them.
    Component.ConditionalRender({
      component: Component.TagList(),
      condition: (page) => !/(^|\/)index$|^tags\//.test(page.fileData.slug ?? ""),
    }),
    Component.LiteYouTube(),
    Component.Lightbox(),
    Component.Opening(),
    Component.Blog(),
  ],
  footer: Component.Footer({
    links: {
      Résumé: "/static/Ariet_Peter_Producer_Resume_2026.pdf",
      LinkedIn: "https://www.linkedin.com/in/peter-ariet/",
      X: "https://x.com/peterariet",
      IMDb: "https://www.imdb.com/name/nm13083922/",
      Instagram: "https://www.instagram.com/peterariet/",
    },
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    // The homepage carries its own name and role in content/index.md,
    // so the generic breadcrumbs and article title are skipped there.
    Component.ConditionalRender({
      component: Component.Breadcrumbs({ showCurrentPage: false }),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.ConditionalRender({
      component: Component.ArticleTitle(),
      condition: (page) => page.fileData.slug !== "index",
    }),
    // Project pages give their dates in the facts list
    Component.ConditionalRender({
      component: Component.ContentMeta({ showReadingTime: false }),
      condition: (page) => !page.fileData.slug?.startsWith("Productions/"),
    }),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
        { Component: Component.ReaderMode() },
      ],
    }),
    Component.Explorer({
      folderDefaultState: "open",
      useSavedState: false,
      sortFn: explorerSortFn,
    }),
  ],
  right: [
    Component.Graph(),
    Component.DesktopOnly(Component.TableOfContents()),
    Component.Backlinks(),
  ],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [
    Component.Breadcrumbs({ showCurrentPage: false }),
    Component.ArticleTitle(),
    Component.ContentMeta(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({
      components: [
        {
          Component: Component.Search(),
          grow: true,
        },
        { Component: Component.Darkmode() },
      ],
    }),
    Component.Explorer({
      folderDefaultState: "open",
      useSavedState: false,
      sortFn: explorerSortFn,
    }),
  ],
  right: [Component.Graph(), Component.Backlinks()],
}
