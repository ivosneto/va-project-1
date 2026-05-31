import { readFile } from 'fs/promises'
import { fileURLToPath } from 'url'
import path from 'path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const dataPath = path.join(__dirname, '..', 'boardgames_100.json')
const ldaModulePath = path.join(__dirname, '..', 'src', '_public', 'lda.js')

async function main(){
  const raw = await readFile(dataPath, 'utf8')
  const games = JSON.parse(raw)

  const { computeAndProject } = await import('file://' + ldaModulePath)

  const res = computeAndProject(games, 'category', 2, { includeNumeric: true, includeMechanics: true, includeCategories: true })

  const { projectedGames, uniqueLabels } = res
  console.log('Unique labels:', uniqueLabels.length)
  const counts = {}
  projectedGames.forEach(p => counts[p.label] = (counts[p.label]||0)+1)
  const sorted = Object.entries(counts).sort((a,b)=>b[1]-a[1])
  console.log('Top labels (label:count):')
  console.log(sorted.slice(0,10).map(x=>x.join(': ')).join('\n'))

  console.log('\nSample projected points (first 12):')
  projectedGames.slice(0,12).forEach(g=>{
    console.log(`${g.title} — ${g.label} — x=${g.x.toFixed(3)}, y=${g.y.toFixed(3)}, rating=${g.rating}`)
  })
}

main().catch(err=>{ console.error(err); process.exit(1) })
