import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url))

export const NON_AFFILIATION_EN =
  'Illustrative mock data; no affiliation with or endorsement by the named institutions.'
export const NON_AFFILIATION_BN =
  'উদাহরণমূলক মক ডেটা; উল্লিখিত প্রতিষ্ঠানগুলোর সাথে কোনো সম্পৃক্ততা বা অনুমোদন নেই।'

export function readRepoFile(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8')
}

export function listSourceFiles(dirRelPath, exts) {
  return fs
    .readdirSync(path.join(REPO_ROOT, dirRelPath), { recursive: true })
    .filter((f) => exts.includes(path.extname(f)))
    .map((f) => path.posix.join(dirRelPath, f.split(path.sep).join('/')))
}
