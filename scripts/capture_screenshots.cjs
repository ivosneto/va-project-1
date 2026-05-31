const puppeteer = require('puppeteer')
const fs = require('fs')

const base = 'http://localhost:3000'

async function capture(){
  const browser = await puppeteer.launch({headless: true, args:['--no-sandbox','--disable-setuid-sandbox']})
  const page = await browser.newPage()
  page.setViewport({width: 1200, height: 900})

  await page.goto(base, {waitUntil:'networkidle2'})
  // click load boardgames
  try {
    await page.click('#load_boardgames_button')
  } catch(e) { console.log('load button not found', e) }
  // wait for barchart to appear
  try { await page.waitForSelector('#barchart_svg', {timeout:3000}) } catch(e) {}

  // screenshot barchart
  const b = await page.$('#barchart_svg')
  if (b) await b.screenshot({path:'screenshots/barchart.png'})

  // screenshot scatterplot
  try { await page.waitForSelector('#scatterplot_svg', {timeout:3000}) } catch(e) {}
  const s = await page.$('#scatterplot_svg')
  if (s) await s.screenshot({path:'screenshots/scatterplot.png'})

  // run LDA: click Run LDA
  try {
    await page.click('#run_lda_button')
  } catch(e) { console.log('run lda button not found', e) }
  // wait for lda svg to appear or update
  try { await page.waitForSelector('#lda_svg', {timeout:3000}) } catch(e) {}

  const l = await page.$('#lda_svg')
  if (l) await l.screenshot({path:'screenshots/lda.png'})

  // generate PDF of slides
  const slidesLocalPath = require('path').join(__dirname, '..', 'slides.html')
  const pageSlides = await browser.newPage()
  // Always load slides locally to avoid server routing errors
  await pageSlides.goto('file://' + slidesLocalPath, {waitUntil:'load'})
  await pageSlides.pdf({path:'slides.pdf', format:'A4'})

  await browser.close()
}

(async ()=>{
  if (!fs.existsSync('screenshots')) fs.mkdirSync('screenshots')
  try {
    await capture()
    console.log('Screenshots and slides.pdf generated in ./screenshots and slides.pdf')
  } catch (e) {
    console.error('Capture failed:', e)
    process.exit(1)
  }
})()
