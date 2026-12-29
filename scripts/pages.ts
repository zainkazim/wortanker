/** Publishes dist-pages to the gh-pages branch. Adds a commit; never rewrites the branch. */
import { execFileSync } from 'node:child_process'
import { copyFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const dir = resolve('dist-pages')
const index = resolve('.git/pages-index')
const git = (args: string[], env = {}) => execFileSync('git', args, { encoding: 'utf8', env: { ...process.env, ...env } }).trim()

copyFileSync(`${dir}/index.html`, `${dir}/404.html`) // lets links such as /journey open directly
writeFileSync(`${dir}/.nojekyll`, '')
rmSync(index, { force: true })
const env = { GIT_INDEX_FILE: index, GIT_WORK_TREE: dir, GIT_DIR: resolve('.git') }
execFileSync('git', ['add', '--all', '--force', '.'], { cwd: dir, env: { ...process.env, ...env }, stdio: 'ignore' })
const tree = git(['write-tree'], env)
rmSync(index, { force: true })
const parent = git(['ls-remote', 'origin', 'refs/heads/gh-pages']).split(/\s/)[0]
if (parent) git(['fetch', '--quiet', 'origin', 'gh-pages'])
const commit = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', `Publish ${git(['rev-parse', '--short', 'HEAD'])}`])
git(['push', '--quiet', 'origin', `${commit}:refs/heads/gh-pages`])
console.log(`Published ${commit.slice(0, 7)} to gh-pages.`)
