class MovieModel {
  constructor({
    id = null,
    title,
    release_year,
    synopsis = null,
    poster_url = null,
    created_by = null,
    created_at = null,
    updated_at = null,
  } = {}) {
    this.id = id;
    this.title = title;
    this.release_year = release_year;
    this.synopsis = synopsis;
    this.poster_url = poster_url;
    this.created_by = created_by;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
}

const movieFields = [
  'id',
  'title',
  'release_year',
  'synopsis',
  'poster_url',
  'created_by',
  'created_at',
  'updated_at',
];

module.exports = {
  MovieModel,
  movieFields,
};