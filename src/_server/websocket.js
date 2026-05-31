//import * as csv from "csv-parser"
import { parse } from "csv-parse";
import * as fs from "fs"
import { print_clientConnected, print_clientDisconnected } from "./static/utils.js"
// const preprocessing = require("./preprocessing.js")
import { is_below_max_weight, parse_numbers, calc_bmi } from "./preprocessing.js"
import { getExampleLDA } from "./druidExample.js";

const file_path = "data/"
const file_name = "example_data.csv"

/**
 * Does some console.logs when a client connected.
 * Also sets up the listener, if the client disconnects.
 * @param {*} socket 
 */
export function setupConnection(socket) {
  print_clientConnected(socket.id)

  /**
   * Listener that is called, if client disconnects.
   */
  socket.on("disconnect", () => {
    print_clientDisconnected(socket.id)
  })

  /**
   * # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # #
   * 
   * !!!!! Here an below, you can/should edit the code  !!!!!
   * - you can modify the getData listener
   * - you can add other listeners for other functionalities
   * 
   * # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # #
   */


  /**
   * Listener that is called, if a message was sent with the topic "getData"
   * 
   * In this case, the following is done:
   * - Read in the data (.csv in this case) a a stream
   *      (Stream -> data is read in line by line)
   * - Do data preprocessing while reading in:
   *      - Convert values, that can be represented as numbers to numbers
   *      - Calculate the BMI for every data row (person)
   *      - Filtering: if the row has a value, that contradicts the filtering parameters, data row will be excluded
   *          (in this case: weight should not be larger than the max_weight filter-parameter)
   */
  socket.on("getData", (obj) => {
    console.log(`Data request with properties ${JSON.stringify(obj)}...`)

    getExampleLDA(); //Example how to use druidjs. Just prints to the console for now


    let parameters = obj.parameters

    let jsonArray = []

    // This is reading the .csv file line by line
    // So we can filter it line by line
    // This saves a lot of RAM and processing time
    fs.createReadStream(file_path + file_name)
      .pipe(parse({ delimiter: ',', columns: true }))
      .on('data', function (row) {
        row = parse_numbers(row)
        row = calc_bmi(row)
        // Filtering the data according the given parameter
        // If it fits the parameter, add it to the result-array
        let row_meets_criteria = is_below_max_weight(parameters, row)
        if (row_meets_criteria) {
          jsonArray.push(row)
        }
      })
      .on("end", () => { //when all data is ready and processed, send it to the frontend of the socket
        socket.emit("freshData", {
          timestamp: new Date().getTime(),
          data: jsonArray,
          parameters: parameters,
        })
      })
    console.log(`freshData emitted`)
  })

  /**
   * Listener to send preprocessed boardgames summary
   */
  socket.on("getBoardgames", (obj) => {
    console.log(`Boardgames summary request with properties ${JSON.stringify(obj)}...`)
    try {
      const raw = fs.readFileSync("boardgames_100.json", { encoding: "utf8" })
      const games = JSON.parse(raw)

      // Preprocess: derive avgPlaytime, playerBucket, rating, reviews
      const processed = games.map((g) => {
        const minplay = g.minplaytime || 0
        const maxplay = g.maxplaytime || minplay
        const avgPlaytime = (minplay + maxplay) / 2
        const rating = g.rating && g.rating.rating ? g.rating.rating : null
        const reviews = g.rating && g.rating.num_of_reviews ? g.rating.num_of_reviews : 0
        const minplayers = g.minplayers || null
        const maxplayers = g.maxplayers || null
        const minage = g.minage || null
        // attempt to extract designer info from possible fields (normalize to string)
        let designer = null
        try {
          const d1 = g.credit && g.credit.designer
          const credits = g.credit && g.credit.credits
          const creators = g.credit && g.credit.creators
          if (d1) {
            if (Array.isArray(d1)) {
              designer = d1.map(x => (typeof x === 'object' && x !== null) ? (x.name || x.fullname || JSON.stringify(x)) : String(x)).join(', ')
            } else if (typeof d1 === 'string') {
              designer = d1
            } else if (typeof d1 === 'object' && d1 !== null) {
              designer = d1.name || d1.fullname || JSON.stringify(d1)
            }
          } else if (credits && Array.isArray(credits)) {
            const d = credits.find(c => c.role && String(c.role).toLowerCase().includes('designer'))
            if (d) designer = d.name || (typeof d === 'string' ? d : JSON.stringify(d))
          } else if (creators) {
            if (Array.isArray(creators)) designer = creators.join(', ')
            else designer = String(creators)
          }
        } catch (e) {
          designer = null
        }

        return {
          id: g.id,
          title: g.title,
          year: g.year,
          avgPlaytime,
          rating,
          reviews,
          minplayers,
          maxplayers,
          designer,
          minage,
          categories: g.types && g.types.categories ? g.types.categories.map(c=>c.name) : [],
          mechanics: g.types && g.types.mechanics ? g.types.mechanics.map(m=>m.name) : [],
        }
      })

      // Histogram bins for avgPlaytime
      const binsDef = [0,30,60,120,300]
      const bins = binsDef.slice(0,-1).map((low, i) => ({
        range: `${low}-${binsDef[i+1]}`,
        low,
        high: binsDef[i+1],
        count: 0,
        avgRating: 0,
      }))
      processed.forEach((p) => {
        const bidx = bins.findIndex(b => p.avgPlaytime >= b.low && p.avgPlaytime < b.high)
        if (bidx >= 0) {
          bins[bidx].count++
          bins[bidx].avgRating += (p.rating || 0)
        }
      })
      bins.forEach(b => { if (b.count>0) b.avgRating = b.avgRating / b.count; else b.avgRating = 0 })

      // Aggregate rating by player buckets
      const playerBuckets = {
        '1': { count:0, sum:0 },
        '2': { count:0, sum:0 },
        '3-4': { count:0, sum:0 },
        '5+': { count:0, sum:0 },
      }
      processed.forEach(p => {
        let key = '5+'
        if (p.minplayers === 1) key = '1'
        else if (p.minplayers === 2) key = '2'
        else if (p.minplayers >=3 && p.minplayers <=4) key = '3-4'
        playerBuckets[key].count++
        playerBuckets[key].sum += (p.rating || 0)
      })
      const ratingByPlayers = Object.keys(playerBuckets).map(k => ({
        bucket: k,
        count: playerBuckets[k].count,
        avgRating: playerBuckets[k].count>0 ? playerBuckets[k].sum / playerBuckets[k].count : 0,
      }))

      // Scatter data: avgPlaytime vs rating (size by reviews)
      const scatter = processed.map(p => ({
        title: p.title,
        avgPlaytime: p.avgPlaytime,
        rating: p.rating,
        reviews: p.reviews,
        minplayers: p.minplayers,
      }))

      socket.emit("boardgamesSummary", {
        timestamp: new Date().getTime(),
        bins,
        ratingByPlayers,
        scatter,
      })
      console.log(`boardgamesSummary emitted`)
    } catch (err) {
      console.error("Error preparing boardgames summary:", err)
      socket.emit("boardgamesSummaryError", { error: err.message })
    }
  })

  /**
   * Listener to send full processed boardgames dataset (for LDA)
   */
  socket.on("getBoardgamesFull", (obj) => {
    console.log(`Boardgames FULL request ${JSON.stringify(obj)}...`)
    try {
      const raw = fs.readFileSync("boardgames_100.json", { encoding: "utf8" })
      const games = JSON.parse(raw)

      const processed = games.map((g) => {
        const minplay = g.minplaytime || 0
        const maxplay = g.maxplaytime || minplay
        const avgPlaytime = (minplay + maxplay) / 2
        const rating = g.rating && g.rating.rating ? g.rating.rating : null
        const reviews = g.rating && g.rating.num_of_reviews ? g.rating.num_of_reviews : 0
        const minplayers = g.minplayers || null
        const maxplayers = g.maxplayers || null
        const minage = g.minage || null
        // attempt to extract designer info from possible fields and normalize to string
        let designer = null
        try {
          const d1 = g.credit && g.credit.designer
          const credits = g.credit && g.credit.credits
          const creators = g.credit && g.credit.creators
          if (d1) {
            if (Array.isArray(d1)) {
              designer = d1.map(x => (typeof x === 'object' && x !== null) ? (x.name || x.fullname || JSON.stringify(x)) : String(x)).join(', ')
            } else if (typeof d1 === 'string') {
              designer = d1
            } else if (typeof d1 === 'object' && d1 !== null) {
              designer = d1.name || d1.fullname || JSON.stringify(d1)
            }
          } else if (credits && Array.isArray(credits)) {
            const d = credits.find(c => c.role && String(c.role).toLowerCase().includes('designer'))
            if (d) designer = d.name || (typeof d === 'string' ? d : JSON.stringify(d))
          } else if (creators) {
            if (Array.isArray(creators)) designer = creators.join(', ')
            else designer = String(creators)
          }
        } catch (e) {
          designer = null
        }

        return {
          id: g.id,
          title: g.title,
          year: g.year,
          avgPlaytime,
          rating,
          reviews,
          minplayers,
          maxplayers,
          designer,
          minage,
          categories: g.types && g.types.categories ? g.types.categories.map(c=>c.name) : [],
          mechanics: g.types && g.types.mechanics ? g.types.mechanics.map(m=>m.name) : [],
        }
      })

      socket.emit('boardgamesFull', { timestamp: new Date().getTime(), games: processed })
      console.log('boardgamesFull emitted')
    } catch (err) {
      console.error('Error preparing boardgames full:', err)
      socket.emit('boardgamesFullError', { error: err.message })
    }
  })
}