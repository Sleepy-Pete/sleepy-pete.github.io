import { QuartzComponent, QuartzComponentConstructor } from "./types"
// @ts-ignore
import script from "./scripts/ytlite.inline"

// Renders nothing itself; ships the script that starts a YouTube video on a
// click. The still pictures come from plugins/transformers/youtube.ts, and the
// styles are in styles/custom.scss under .yt-lite.
const LiteYouTube: QuartzComponent = () => null

LiteYouTube.afterDOMLoaded = script

export default (() => LiteYouTube) satisfies QuartzComponentConstructor
