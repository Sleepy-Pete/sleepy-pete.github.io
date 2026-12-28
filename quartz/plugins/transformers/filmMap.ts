import fs from "node:fs"
import path from "node:path"
import { Element, ElementContent, Root } from "hast"
import { fromHtmlIsomorphic } from "hast-util-from-html-isomorphic"
import { visit } from "unist-util-visit"
import { QuartzTransformerPlugin } from "../types"
import { QUARTZ } from "../../util/path"
import { filmMap } from "../../util/filmMap"

// Fills <div data-film-map="name"></div> with the map and the list of the
// screenings in data/name-screenings.json. The styles are in styles/film-map.scss.
export const FilmMap: QuartzTransformerPlugin = () => ({
  name: "FilmMap",
  htmlPlugins() {
    return [
      () => (tree: Root) => {
        visit(tree, "element", (node: Element) => {
          const name = node.properties.dataFilmMap
          if (!name) return
          const file = path.join(QUARTZ, "data", `${name}-screenings.json`)
          const html = filmMap(JSON.parse(fs.readFileSync(file, "utf8")))
          node.properties = {}
          node.children = fromHtmlIsomorphic(html, { fragment: true }).children as ElementContent[]
        })
      },
    ]
  },
})
