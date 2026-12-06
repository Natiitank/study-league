/** @type {import('next').NextConfig} */

// When built by GitHub Actions for GitHub Pages, the site lives at
// https://natiitank.github.io/study-league/ so every link needs that prefix.
const basePath = process.env.PAGES_BASE_PATH || ''

const nextConfig = {
  output: 'export', // plain HTML/CSS/JS files: can be hosted anywhere, no server needed
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
}

export default nextConfig
