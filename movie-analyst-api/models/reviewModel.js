class ReviewModel {
  constructor({
    id = null,
    movie_id,
    reviewer_id,
    score,
    review_url = null,
    comment = null,
    created_by = null,
    created_at = null,
    updated_at = null,
  } = {}) {
    this.id = id;
    this.movie_id = movie_id;
    this.reviewer_id = reviewer_id;
    this.score = score;
    this.review_url = review_url;
    this.comment = comment;
    this.created_by = created_by;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
}

const reviewFields = [
  'id',
  'movie_id',
  'reviewer_id',
  'score',
  'review_url',
  'comment',
  'created_by',
  'created_at',
  'updated_at',
];

module.exports = {
  ReviewModel,
  reviewFields,
};