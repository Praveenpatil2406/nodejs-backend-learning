const express = require('express')
const app = express()
app.use(express.json())
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')

const dbPath = path.join(__dirname, 'covid19India.db')
let db = null
const initializeServerAndDb = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log(`Server is Running at http://localhost:3000`)
    })
  } catch (e) {
    console.log(`DB error : ${e.message}`)
    process.exit(1)
  }
}
initializeServerAndDb()

//Get states API
app.get('/states/', async (request, response) => {
  const getStatesQurey = `SELECT * FROM state ORDER BY state_id;`
  const statesArray = await db.all(getStatesQurey)
  response.send(
    statesArray.map(eachState => ({
      stateId: eachState.state_id,
      stateName: eachState.state_name,
      population: eachState.population,
    })),
  )
})

//Get State API

const convertToCamelCase = eachState => {
  return {
    stateId: eachState.state_id,
    stateName: eachState.state_name,
    population: eachState.population,
  }
}
app.get('/states/:stateId/', async (request, response) => {
  const {stateId} = request.params
  const getStateQuery = `SELECT * FROM
     state WHERE state_id=${stateId};`
  const state = await db.get(getStateQuery)
  response.send(convertToCamelCase(state))
})

//Post district API
app.post('/districts/', async (request, response) => {
  const districtDetails = request.body
  const {districtName, stateId, cases, cured, active, deaths} = districtDetails
  const addDistrictQuery = `
  INSERT INTO district (district_name, state_id, cases, cured, active, deaths)
  values('${districtName}', ${stateId},${cases},${cured}, ${active}, ${deaths});
  `
  await db.run(addDistrictQuery)
  response.send('District Successfully Added')
})

//Get District API
const convertToCameCase = district => {
  return {
    districtId: district.district_id,
    districtName: district.district_name,
    stateId: district.state_id,
    cases: district.cases,
    cured: district.cured,
    active: district.active,
    deaths: district.deaths,
  }
}

app.get('/districts/:districtId/', async (request, response) => {
  const {districtId} = request.params
  const getDistrictQuery = `
  SELECT * FROM district where district_id = ${districtId};`
  const district = await db.get(getDistrictQuery)
  response.send(convertToCameCase(district))
})

//Delete district API
app.delete('/districts/:districtId/', async (request, response) => {
  const {districtId} = request.params
  const deleteDistrictQuery = `DELETE FROM district 
  WHERE district_id=${districtId};`
  await db.run(deleteDistrictQuery)
  response.send('District Removed')
})

//
app.put('/districts/:districtId/', async (request, response) => {
  const {districtId} = request.params
  const districtDetails = request.body
  const {districtName, stateId, cases, cured, active, deaths} = districtDetails
  const updatedDistrictQuery = `UPDATE district 
  SET 
  district_name='${districtName}',
   state_id=${stateId},
    cases=${cases},
     cured=${cured},
      active=${active},
       deaths=${deaths}
       WHERE district_id=${districtId} ;`
  await db.run(updatedDistrictQuery)
  response.send('District Details Updated')
})

//Get statesDetail API
app.get('/states/:stateId/stats/', async (request, response) => {
  const {stateId} = request.params
  const getStateStatQuery = `
  SELECT SUM(cases), SUM(cured),SUM(active),SUM(deaths) FROM district WHERE state_id = ${stateId};`
  const stats = await db.get(getStateStatQuery)
  response.send({
    totalCases: stats['SUM(cases)'],
    totalCured: stats['SUM(cured)'],
    totalActive: stats['SUM(active)'],
    totalDeaths: stats['SUM(deaths)'],
  })
})

//Get stateName API

app.get('/districts/:districtId/details/', async (request, response) => {
  const {districtId} = request.params
  const getStateIdQuery = `SELECT state_id FROM district WHERE district_id = ${districtId};`
  const stateResponse = await db.get(getStateIdQuery)
  console.log(stateResponse)
  const getStateNameQuery = `SELECT state_name from state WHERE state_id = ${stateResponse.state_id};`
  const stateName = await db.get(getStateNameQuery)
  response.send({stateName: stateName.state_name})
})

module.exports = app
