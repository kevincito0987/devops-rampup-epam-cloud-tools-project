class ReviewerModel {
  constructor({
    id = null,
    publication_id,
    name,
    avatar_url = null,
    created_at = null,
    updated_at = null,
  } = {}) {
    this.id = id;
    this.publication_id = publication_id;
    this.name = name;
    this.avatar_url = avatar_url;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
}

const reviewerFields = [
  'id',
  'publication_id',
  'name',
  'avatar_url',
  'created_at',
  'updated_at',
];

module.exports = {
  ReviewerModel,
  reviewerFields,
};