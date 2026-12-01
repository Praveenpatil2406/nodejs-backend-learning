const express = require('express')
const app = express()
const {open} = require('sqlite')
const sqlite3 = require('sqlite3')
const path = require('path')
app.use(express.json())
const dbPath = path.join(__dirname, 'moviesData.db')

let db = null

const initializeDbAndServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    })
    app.listen(3000, () => {
      console.log('Server Running http://localhost:3000/')
    })
  } catch (e) {
    console.log(`DB Error: ${e.message}`)
    process.exit(1)
  }
}

initializeDbAndServer()

//GET movies API
app.get('/movies/', async (request, response) => {
  const getMoviesQuery = `SELECT movie_name FROM movie ORDER BY movie_id;`
  const movies = await db.all(getMoviesQuery)
  response.send(movies.map(eachMovie => ({movieName: eachMovie.movie_name})))
})

//Post a movie API
app.post('/movies/', async (request, response) => {
  const movieDetail = request.body
  const {directorId, movieName, leadActor} = movieDetail

  const addMovieQuery = `insert into movie (director_id,movie_name,lead_actor) 
  values (${directorId}, '${movieName}', '${leadActor}');`
  const dbResponse = await db.run(addMovieQuery)
  console.log(dbResponse)
  response.send('Movie Successfully Added')
})

//GET movie API
const convertToCamelCase = movie => ({
  movieId: movie.movie_id,
  directorId: movie.director_id,
  movieName: movie.movie_name,
  leadActor: movie.lead_actor,
})
app.get('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const getMovieQuery = `select * from movie where movie_id = ${movieId};`
  const movie = await db.get(getMovieQuery)
  console.log(movie)
  response.send(convertToCamelCase(movie))
})

//UPDATE movie API
app.put('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const movieDetail = request.body
  const {directorId, movieName, leadActor} = movieDetail
  const updatedQuery = `UPDATE movie
    SET 
    director_id=${directorId},
    movie_name='${movieName}',
    lead_actor='${leadActor}'
    Where movie_id = ${movieId};`
  const dbRespone = await db.run(updatedQuery)
  console.log(dbRespone)
  response.send('Movie Details Updated')
})

//Delete movie API
app.delete('/movies/:movieId/', async (request, response) => {
  const {movieId} = request.params
  const deleteMovieQuery = `
  DELETE FROM movie
  Where movie_id = ${movieId};`
  await db.run(deleteMovieQuery)
  response.send('Movie Removed')
})

//GET directors API
app.get('/directors/', async (request, response) => {
  const gerDirectorsQuery = `SELECT * FROM director ORDER BY director_id;`
  const directors = await db.all(gerDirectorsQuery)
  response.send(
    directors.map(eachDirector => ({
      directorId: eachDirector.director_id,
      directorName: eachDirector.director_name,
    })),
  )
})

app.get('/directors/:directorId/movies/', async (request, response) => {
  const {directorId} = request.params
  const getMovieNames = `
  SELECT * FROM movie Where director_id = ${directorId};`
  const directors = await db.all(getMovieNames)
  response.send(
    directors.map(eachDirector => ({
      movieName: eachDirector.movie_name,
    })),
  )
})

module.exports = app
