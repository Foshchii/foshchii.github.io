// Lists the English course texts that a language file of Danskdag has no translation for.
// Such a text is shown in English, so this is a reminder and never an error.
// Run: node .github/scripts/check_translation.mjs [folder that holds dansk]
import { readFileSync, readdirSync } from 'node:fs'
import { createContext, runInContext, Script } from 'node:vm'

const folder = new URL('dansk/', process.argv[2] ? new URL(process.argv[2].replace(/\/?$/, '/'), 'file://' + process.cwd() + '/') : new URL('../../', import.meta.url))
const read = name => readFileSync(new URL(name, folder), 'utf8')
const page = read('index.html')
// The declaration of one table, up to the line that puts the translation in place.
const tables = [...page.matchAll(/^localise\('(\w+)',((?:Object\.values\()?(\w+).*)\)$/gm)].map(call => {
  const [, table, rows, name] = call
  const start = page.lastIndexOf(`\nconst ${name}=`, call.index)
  let source = page.slice(start, call.index)
  // A table may be followed by other code: stop at the first line that makes the declaration complete.
  for (let end = source.indexOf('\n', 1); end > 0; end = source.indexOf('\n', end + 1)) {
    try { new Script(source.slice(0, end)); if (!/^\s*[.\[(`]/.test(source.slice(end + 1))) { source = source.slice(0, end); break } } catch {}
  }
  return `{${source}\n;danskdagLang.table('${table}',${rows})}`
})

// Stands in for anything a table takes from elsewhere in the page.
const stand = new Proxy(function () {}, { get: (_, key) => key === Symbol.toPrimitive ? () => '' : stand, apply: () => stand })

for (const file of readdirSync(new URL('lang/', folder)).filter(name => /^[a-z]{2}\.js$/.test(name))) {
  const code = file.slice(0, 2)
  const world = createContext({ Intl })
  world.window = world
  runInContext(read('lang/language.js'), world)
  runInContext(read('lang/' + file), world)
  for (let i = 0; i < tables.length;) {
    try { runInContext(tables[i], world); i++ }
    // A table can name a link or a piece of code from elsewhere in the page. Those aren't texts.
    catch (error) {
      const name = /^(\w+) is not defined$/.exec(error.message)?.[1]
      if (!name) throw error
      world[name] = stand
    }
  }
  const missing = [...world.danskdagLang.missing].filter(text => /[A-Za-z]{2}/.test(text))
  if (missing.length) console.log(`${code}: ${missing.length} course texts still in English, such as “${missing[0].slice(0, 90)}”`)
  if (process.argv.includes('--all')) missing.forEach(text => console.log('  ' + text))
}
