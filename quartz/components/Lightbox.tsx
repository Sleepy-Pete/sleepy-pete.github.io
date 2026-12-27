import { QuartzComponent, QuartzComponentConstructor } from "./types"
// @ts-ignore
import script from "./scripts/lightbox.inline"

// Renders nothing itself; ships the script that opens article pictures at
// full size. Styles live in styles/custom.scss under .lightbox.
const Lightbox: QuartzComponent = () => null

Lightbox.afterDOMLoaded = script

export default (() => Lightbox) satisfies QuartzComponentConstructor
