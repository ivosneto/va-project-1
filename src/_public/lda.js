import { Matrix, EVD } from 'ml-matrix'

function zscore(arr) {
  const mean = arr.reduce((a,b)=>a+b,0)/arr.length
  const sd = Math.sqrt(arr.reduce((s,v)=>s+(v-mean)*(v-mean),0)/arr.length)
  return arr.map(v => sd===0?0:(v-mean)/sd)
}

function unique(values) {
  return Array.from(new Set(values))
}

export function buildFeatureMatrix(games, options={includeNumeric:true, includeMechanics:true, includeCategories:true}) {
  // collect vocab
  const cats = options.includeCategories ? unique(games.flatMap(g=>g.categories)) : []
  const mechs = options.includeMechanics ? unique(games.flatMap(g=>g.mechanics)) : []

  const n = games.length
  const playtimes = games.map(g=>g.avgPlaytime||0)
  const ratings = games.map(g=>g.rating||0)
  const minplayers = games.map(g=>g.minplayers||0)
  const reviews = games.map(g=>Math.log1p(g.reviews||0))

  const play_z = zscore(playtimes)
  const rating_z = zscore(ratings)
  const minp_z = zscore(minplayers)
  const rev_z = zscore(reviews)

  const X = []
  for (let i=0;i<n;i++){
    const row = []
    if (options.includeNumeric) row.push(play_z[i], rating_z[i], minp_z[i], rev_z[i])
    // categories one-hot (first category only)
    if (options.includeCategories) {
      const catVec = new Array(cats.length).fill(0)
      if (games[i].categories && games[i].categories.length>0) {
        const idx = cats.indexOf(games[i].categories[0])
        if (idx>=0) catVec[idx]=1
      }
      row.push(...catVec)
    }
    // mechanics multi-hot
    if (options.includeMechanics) {
      const mechVec = mechs.map(m => games[i].mechanics && games[i].mechanics.indexOf(m)>=0 ? 1 : 0)
      row.push(...mechVec)
    }
    X.push(row)
  }

  return { X: new Matrix(X), cats, mechs }
}

export function runLDA(matrixX, labels, nComponents=2) {
  // labels: array of class labels per sample
  const Xmat = matrixX
  const X = Xmat.to2DArray()
  const n = X.length
  const d = X[0].length

  const uniqueLabels = Array.from(new Set(labels))

  // overall mean
  const overallMean = new Array(d).fill(0)
  for (let j=0;j<d;j++) for (let i=0;i<n;i++) overallMean[j] += X[i][j]
  for (let j=0;j<d;j++) overallMean[j] /= n

  // initialize Sw and Sb
  const SwArr = Array.from({length:d}, ()=> new Array(d).fill(0))
  const SbArr = Array.from({length:d}, ()=> new Array(d).fill(0))

  uniqueLabels.forEach(lbl => {
    const idx = labels.map((v,i)=> v===lbl ? i : -1).filter(i=>i>=0)
    if (idx.length===0) return
    // mean for class
    const mean_i = new Array(d).fill(0)
    idx.forEach(ii=> { for (let j=0;j<d;j++) mean_i[j] += X[ii][j] })
    for (let j=0;j<d;j++) mean_i[j] /= idx.length

    // within-class scatter
    idx.forEach(ii => {
      const diff = new Array(d)
      for (let j=0;j<d;j++) diff[j] = X[ii][j] - mean_i[j]
      for (let a=0;a<d;a++) for (let b=0;b<d;b++) SwArr[a][b] += diff[a]*diff[b]
    })

    // between-class scatter
    const meanDiff = new Array(d)
    for (let j=0;j<d;j++) meanDiff[j] = mean_i[j] - overallMean[j]
    for (let a=0;a<d;a++) for (let b=0;b<d;b++) SbArr[a][b] += idx.length * meanDiff[a]*meanDiff[b]
  })

  const Sw = new Matrix(SwArr)
  const Sb = new Matrix(SbArr)

  // solve inv(Sw) * Sb
  const reg = Matrix.eye(d, d).mul(1e-6)
  const SwReg = Sw.add(reg)
  let A
  if (typeof SwReg.solve === 'function') {
    A = SwReg.solve(Sb)
  } else if (typeof SwReg.inverse === 'function') {
    A = SwReg.inverse().mmul(Sb)
  } else {
    // fallback: try using EVD-based inversion
    const swEvd = new EVD(SwReg)
    const D = swEvd.realEigenvalues
    const V = swEvd.eigenvectorMatrix
    // build D^{-1}
    const Dinv = Matrix.zeros(D.length, D.length)
    for (let i=0;i<D.length;i++) Dinv.set(i,i, D[i]===0?0:1/D[i])
    const Vinv = V.transpose().mmul(Dinv).mmul(V)
    A = Vinv.mmul(Sb)
  }

  const evd = new EVD(A)
  const eigenvectors = evd.eigenvectorMatrix
  const eigenvalues = evd.realEigenvalues

  // sort by eigenvalue desc
  const idxs = eigenvalues.map((v,i)=>[v,i]).sort((a,b)=>b[0]-a[0]).map(x=>x[1])
  const W = Matrix.zeros(d, nComponents)
  for (let i=0;i<nComponents;i++){
    const col = eigenvectors.getColumn(idxs[i])
    for (let r=0;r<d;r++) W.set(r,i,col[r])
  }

  // projection
  const Y = Xmat.mmul(W)
  const result = []
  for (let i=0;i<n;i++){
    result.push({ x: Y.get(i,0), y: nComponents>1 ? Y.get(i,1) : 0 })
  }
  return { projected: result, W, uniqueLabels }
}

export function computeAndProject(games, labelField='category', nComponents=2, options={includeNumeric:true, includeMechanics:true, includeCategories:true}) {
  const { X, cats, mechs } = buildFeatureMatrix(games, options)
  const labels = games.map(g => {
    if (labelField==='category') return (g.categories && g.categories.length>0)? g.categories[0] : 'Unknown'
    if (labelField==='designer') return (g.designer||'Unknown')
    return 'Unknown'
  })
  const { projected, uniqueLabels } = runLDA(X, labels, nComponents)
  const projectedGames = games.map((g,i) => ({
    title: g.title,
    x: projected[i].x,
    y: projected[i].y,
    label: labels[i],
    rating: g.rating,
    avgPlaytime: g.avgPlaytime
  }))
  return { projectedGames, uniqueLabels }
}
