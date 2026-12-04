class MovieWatchSourceModel {
  constructor({
    id = null,
    movie_id,
    source_type,
    provider_name,
    watch_url,
    created_by = null,
    created_at = null,
    updated_at = null,
  } = {}) {
    this.id = id;
    this.movie_id = movie_id;
    this.source_type = source_type;
    this.provider_name = provider_name;
    this.watch_url = watch_url;
    this.created_by = created_by;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
}

const movieWatchSourceFields = [
  'id',
  'movie_id',
  'source_type',
  'provider_name',
  'watch_url',
  'created_by',
  'created_at',
  'updated_at',
];

module.exports = {
  MovieWatchSourceModel,
  movieWatchSourceFields,
};