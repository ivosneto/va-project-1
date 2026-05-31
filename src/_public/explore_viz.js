import * as d3 from "d3"

export function drawPlaytimeHistogram(bins) {
  const svg = d3.select("#barchart_svg")
  const g = d3.select("#g_barchart")
  const gx = d3.select("#g_x_axis_barchart")
  const gy = d3.select("#g_y_axis_barchart")

  const margin = { top: 50, bottom: 50, left: 60, right: 20 }
  const width = parseInt(svg.style("width"))
  const height = parseInt(svg.style("height"))
  svg.attr("viewBox", `0 0 ${width} ${height}`)

  const x = d3.scaleBand()
    .domain(bins.map(d=>d.range))
    .range([0, width - margin.left - margin.right])
    .padding(0.1)

  const y = d3.scaleLinear()
    .domain([0, d3.max(bins, d=>d.count)])
    .nice()
    .range([height - margin.top - margin.bottom, 0])

  const rects = g.selectAll(".hist_rect").data(bins, d=>d.range)
  rects.enter().append("rect").attr("class","hist_rect")
    .merge(rects)
    .attr("fill","#f39c12")
    .attr("x", d=> margin.left + x(d.range))
    .attr("y", d=> margin.top + y(d.count))
    .attr("width", x.bandwidth())
    .attr("height", d=> height - margin.top - margin.bottom - y(d.count))
    .on('mouseenter', (event,d) => showTooltip(`${d.range}: ${d.count} games<br/>Avg rating: ${d.avgRating.toFixed(2)}`, event.pageX, event.pageY))
    .on('mouseleave', hideTooltip)

  rects.exit().remove()

  gx.attr("transform","translate("+margin.left+","+(height-margin.bottom)+")")
    .call(d3.axisBottom(x))

  gy.attr("transform","translate("+margin.left+","+margin.top+")")
    .call(d3.axisLeft(y).ticks(5))

  // labels
  let x_label = g.selectAll('.x_label').data(["Avg playtime (min)"])
  x_label.enter().append('text').attr('class','x_label')
    .merge(x_label)
    .attr('x', width/2)
    .attr('y', height - 8)
    .attr('text-anchor','middle')
    .text(d=>d)

  let y_label = g.selectAll('.y_label').data(["Number of games"])
  y_label.enter().append('text').attr('class','y_label')
    .merge(y_label)
    .attr('x', -height/2)
    .attr('y', 15)
    .attr('transform','rotate(-90)')
    .attr('text-anchor','middle')
    .text(d=>d)
}

export function drawRatingByPlayers(data) {
  const svg = d3.select('#scatterplot_svg')
  const g = d3.select('#g_scatterplot')
  const gx = d3.select('#g_x_axis_scatterplot')
  const gy = d3.select('#g_y_axis_scatterplot')
  const margin = {top:50,bottom:50,left:60,right:20}
  const width = parseInt(svg.style('width'))
  const height = parseInt(svg.style('height'))
  svg.attr('viewBox', `0 0 ${width} ${height}`)

  const x = d3.scaleBand().domain(data.map(d=>d.bucket)).range([0, width - margin.left - margin.right]).padding(0.2)
  const y = d3.scaleLinear().domain([0, d3.max(data,d=>d.avgRating)]).nice().range([height - margin.top - margin.bottom,0])

  const bars = g.selectAll('.bar').data(data,d=>d.bucket)
  bars.enter().append('rect').attr('class','bar')
    .merge(bars)
    .attr('x', d=> margin.left + x(d.bucket))
    .attr('y', d=> margin.top + y(d.avgRating))
    .attr('width', x.bandwidth())
    .attr('height', d=> height - margin.top - margin.bottom - y(d.avgRating))
    .attr('fill','#3498db')
    .on('mouseenter', (event,d) => showTooltip(`${d.bucket}: ${d.count} games<br/>Avg rating: ${d.avgRating.toFixed(2)}`, event.pageX, event.pageY))
    .on('mouseleave', hideTooltip)

  bars.exit().remove()

  gx.attr('transform','translate('+margin.left+','+(height-margin.bottom)+')').call(d3.axisBottom(x))
  gy.attr('transform','translate('+margin.left+','+margin.top+')').call(d3.axisLeft(y))

  // labels
  let x_label = g.selectAll('.x_label').data(['Min players'])
  x_label.enter().append('text').attr('class','x_label')
    .merge(x_label)
    .attr('x', width/2)
    .attr('y', height - 8)
    .attr('text-anchor','middle')
    .text(d=>d)

  let y_label = g.selectAll('.y_label').data(['Average rating'])
  y_label.enter().append('text').attr('class','y_label')
    .merge(y_label)
    .attr('x', -height/2)
    .attr('y', 15)
    .attr('transform','rotate(-90)')
    .attr('text-anchor','middle')
    .text(d=>d)
}

export function drawPlaytimeRatingScatter(data) {
  // small scatter inside barchart area (reuse barchart svg)
  const svg = d3.select('#barchart_svg')
  const g = d3.select('#g_barchart')
  const gx = d3.select('#g_x_axis_barchart')
  const gy = d3.select('#g_y_axis_barchart')
  const margin = { top: 50, bottom: 50, left: 60, right: 20 }
  const width = parseInt(svg.style('width'))
  const height = parseInt(svg.style('height'))
  svg.attr('viewBox', `0 0 ${width} ${height}`)

  const x = d3.scaleLinear().domain([0, d3.max(data,d=>d.avgPlaytime)]).nice().range([0, width - margin.left - margin.right])
  const y = d3.scaleLinear().domain([0, d3.max(data,d=>d.rating)]).nice().range([height - margin.top - margin.bottom,0])

  const circles = g.selectAll('.scatter2').data(data,d=>d.title)
  circles.enter().append('circle').attr('class','scatter2')
    .merge(circles)
    .attr('cx', d=> margin.left + x(d.avgPlaytime))
    .attr('cy', d=> margin.top + y(d.rating))
    .attr('r', d=> 3 + Math.sqrt(d.reviews||0)/50)
    .attr('fill', '#e67e22')
    .attr('opacity', 0.8)
    .on('mouseenter', (event,d) => showTooltip(`${d.title}<br/>Rating: ${d.rating}<br/>Playtime: ${d.avgPlaytime} min`, event.pageX, event.pageY))
    .on('mouseleave', hideTooltip)

  circles.exit().remove()

  gx.attr('transform','translate('+margin.left+','+(height-margin.bottom)+')').call(d3.axisBottom(x))
  gy.attr('transform','translate('+margin.left+','+margin.top+')').call(d3.axisLeft(y))

  // labels
  let x_label = g.selectAll('.x_label').data(['Avg playtime (min)'])
  x_label.enter().append('text').attr('class','x_label')
    .merge(x_label)
    .attr('x', width/2)
    .attr('y', height - 8)
    .attr('text-anchor','middle')
    .text(d=>d)

  let y_label = g.selectAll('.y_label').data(['Rating'])
  y_label.enter().append('text').attr('class','y_label')
    .merge(y_label)
    .attr('x', -height/2)
    .attr('y', 15)
    .attr('transform','rotate(-90)')
    .attr('text-anchor','middle')
    .text(d=>d)
}

export function drawLDAScatter(points, colorMap, uniqueLabels) {
  // points: [{title,x,y,label,rating,avgPlaytime}]
  const svg = d3.select('#lda_svg')
  const g = d3.select('#g_lda')
  const gx = d3.select('#g_x_axis_lda')
  const gy = d3.select('#g_y_axis_lda')
  const margin = {top:50,bottom:50,left:60,right:20}
  const width = parseInt(svg.style('width'))
  const height = parseInt(svg.style('height'))
  svg.attr('viewBox', `0 0 ${width} ${height}`)

  if (!points || points.length===0) {
    g.selectAll('*').remove(); return
  }

  const x = d3.scaleLinear().domain(d3.extent(points,d=>d.x)).nice().range([0, width - margin.left - margin.right])
  const y = d3.scaleLinear().domain(d3.extent(points,d=>d.y)).nice().range([height - margin.top - margin.bottom,0])

  const circles = g.selectAll('.lda_pt').data(points,d=>d.title)
  circles.enter().append('circle').attr('class','lda_pt')
    .merge(circles)
    .attr('cx', d=> margin.left + x(d.x))
    .attr('cy', d=> margin.top + y(d.y))
    .attr('r', 4)
    .attr('fill', d=> colorMap && colorMap[d.label] ? colorMap[d.label] : '#2ecc71')
    .attr('opacity',0.9)
    .on('mouseenter', (event,d) => showTooltip(`${d.title}<br/>Group: ${d.label}<br/>Rating: ${d.rating}<br/>Playtime: ${d.avgPlaytime}`, event.pageX, event.pageY))
    .on('mouseleave', hideTooltip)
    .append('title')
      .text(d=> `${d.title} — ${d.label} — rating:${d.rating} playtime:${d.avgPlaytime}`)

  circles.exit().remove()

  gx.attr('transform','translate('+margin.left+','+(height-margin.bottom)+')').call(d3.axisBottom(x))
  gy.attr('transform','translate('+margin.left+','+margin.top+')').call(d3.axisLeft(y))
  // legend
  if (uniqueLabels && uniqueLabels.length>0) {
    const legend = svg.selectAll('.lda_legend').data(uniqueLabels)
    const legendG = legend.enter().append('g').attr('class','lda_legend')
      .merge(legend)
      .attr('transform',(d,i)=>`translate(${margin.left + i*80},${10})`)

    legendG.selectAll('rect').data(d=>[d]).join('rect')
      .attr('x',0).attr('y',0).attr('width',12).attr('height',12)
      .attr('fill', d=> colorMap && colorMap[d] ? colorMap[d] : '#2ecc71')

    legendG.selectAll('text').data(d=>[d]).join('text')
      .attr('x',16).attr('y',10).text(d=>d)
  }
}

// Tooltip helpers
function ensureTooltip() {
  let tt = document.getElementById('viz_tooltip')
  if (!tt) {
    tt = document.createElement('div')
    tt.id = 'viz_tooltip'
    tt.style.position = 'fixed'
    tt.style.pointerEvents = 'none'
    tt.style.background = 'rgba(0,0,0,0.8)'
    tt.style.color = '#fff'
    tt.style.padding = '6px 8px'
    tt.style.borderRadius = '4px'
    tt.style.fontSize = '12px'
    tt.style.zIndex = 9999
    tt.style.display = 'none'
    document.body.appendChild(tt)
  }
  return tt
}

function showTooltip(html, x, y) {
  const tt = ensureTooltip()
  tt.innerHTML = html
  tt.style.left = (x + 12) + 'px'
  tt.style.top = (y + 12) + 'px'
  tt.style.display = 'block'
}

  function hideTooltip() {
    const tt = document.getElementById('viz_tooltip')
    if (tt) tt.style.display = 'none'
  }
