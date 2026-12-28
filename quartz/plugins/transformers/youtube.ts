import fs from "node:fs"
import path from "node:path"
import { Element, Root } from "hast"
import { visit } from "unist-util-visit"
import { QuartzTransformerPlugin } from "../types"
import { QUARTZ } from "../../util/path"

// Puts a still picture with a play button in the page in place of each YouTube
// iframe, so the browser contacts YouTube only after a click. The click is
// handled in components/scripts/ytlite.inline.ts, the styles are under .yt-lite.
//
// The picture is, in this order: the iframe's data-poster, the file
// static/images/posters/<video id>.jpg, or YouTube's own small still.

const EMBED = /^https:\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})(?:\?(.*))?$/

function posterFor(id: string): string {
  const file = path.join(QUARTZ, "static", "images", "posters", `${id}.jpg`)
  return fs.existsSync(file)
    ? `/static/images/posters/${id}.jpg`
    : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
}

const el = (
  tagName: string,
  properties: Element["properties"],
  children: Element["children"] = [],
): Element => ({ type: "element", tagName, properties, children })

const playIcon = (): Element =>
  el("svg", { viewBox: "0 0 68 48", "aria-hidden": "true" }, [
    el("path", {
      d: "M66.5 7.7c-.8-2.9-3-5.2-5.9-6C55.4.3 34 0 34 0S12.6.3 7.4 1.7c-2.9.8-5.1 3.1-5.9 6C.1 13 0 24 0 24s.1 11 1.5 16.3c.8 2.9 3 5.2 5.9 6C12.6 47.7 34 48 34 48s21.4-.3 26.6-1.7c2.9-.8 5.1-3.1 5.9-6C67.9 35 68 24 68 24s-.1-11-1.5-16.3z",
      fill: "#f00",
    }),
    el("path", { d: "M45 24 27 14v20l18-10z", fill: "#fff" }),
  ])

export const LiteYouTube: QuartzTransformerPlugin = () => ({
  name: "LiteYouTube",
  htmlPlugins() {
    return [
      () => (tree: Root) => {
        visit(tree, "element", (node: Element) => {
          if (node.tagName !== "iframe") return
          const match = String(node.properties.src ?? "").match(EMBED)
          if (!match || match[1] === "videoseries") return

          const [, id, params] = match
          const title = String(node.properties.title ?? "Video")
          const poster = String(node.properties.dataPoster ?? posterFor(id))

          node.tagName = "div"
          node.properties = {
            className: ["yt-lite"],
            "data-video": id,
            "data-title": title,
            ...(params ? { "data-params": params } : {}),
          }
          node.children = [
            el(
              "button",
              { type: "button", className: ["yt-lite-play"], "aria-label": `Play ${title}` },
              [
                el("img", { src: poster, alt: "", loading: "lazy", decoding: "async" }),
                playIcon(),
                el("span", { className: ["yt-lite-title"] }, [{ type: "text", value: title }]),
              ],
            ),
            el("noscript", {}, [
              el("a", { href: `https://www.youtube.com/watch?v=${id}` }, [
                { type: "text", value: `Watch on YouTube: ${title}` },
              ]),
            ]),
          ]
        })
      },
    ]
  },
})
