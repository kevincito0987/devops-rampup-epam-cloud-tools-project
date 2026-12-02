class UserModel {
  constructor({
    id = null,
    email,
    password_hash = null,
    display_name,
    role = 'user',
    is_active = true,
    created_at = null,
    updated_at = null,
  } = {}) {
    this.id = id;
    this.email = email;
    this.password_hash = password_hash;
    this.display_name = display_name;
    this.role = role;
    this.is_active = Boolean(is_active);
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  toSafeJSON() {
    const { password_hash, ...safeUser } = this;
    return safeUser;
  }
}

const userFields = [
  'id',
  'email',
  'password_hash',
  'display_name',
  'role',
  'is_active',
  'created_at',
  'updated_at',
];

module.exports = {
  UserModel,
  userFields,
};