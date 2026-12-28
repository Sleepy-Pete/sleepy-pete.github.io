import { QuartzComponent, QuartzComponentConstructor } from "./types"
// @ts-ignore
import script from "./scripts/opening.inline"

// Renders nothing itself; ships the script that lets the titles at the top of
// the homepage take turns. Styles live in styles/showcase.scss under .opening.
const Opening: QuartzComponent = () => null

Opening.afterDOMLoaded = script

export default (() => Opening) satisfies QuartzComponentConstructor
