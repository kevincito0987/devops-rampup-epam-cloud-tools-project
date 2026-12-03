class PublicationModel {
  constructor({
    id = null,
    name,
    website_url = null,
    avatar_url = null,
    created_by = null,
    created_at = null,
    updated_at = null,
  } = {}) {
    this.id = id;
    this.name = name;
    this.website_url = website_url;
    this.avatar_url = avatar_url;
    this.created_by = created_by;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
}

const publicationFields = [
  'id',
  'name',
  'website_url',
  'avatar_url',
  'created_by',
  'created_at',
  'updated_at',
];

module.exports = {
  PublicationModel,
  publicationFields,
};