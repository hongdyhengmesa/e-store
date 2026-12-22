const db = require('../models')
const bcrypt = require('bcrypt')
const { ROLES } = require('../constants/access')

const User = db.user
const Role = db.role

const ROLE_IDS_BY_NAME = {
  ADMIN: ROLES.ADMIN,
  USER: ROLES.USER,
  MANAGER: ROLES.MANAGER,
  STAFF: ROLES.STAFF,
}

const ROLE_NAMES_BY_ID = {
  [ROLES.ADMIN]: 'ADMIN',
  [ROLES.USER]: 'USER',
  [ROLES.MANAGER]: 'MANAGER',
  [ROLES.STAFF]: 'STAFF',
}

const resolveRoleId = (role, fallback) => {
  if (!role) return fallback
  return ROLE_IDS_BY_NAME[String(role).trim().toUpperCase()] || fallback
}

module.exports = {
  // ================= GET ALL USERS =================
  async getAll() {
    const users = await User.findAll({
      include: [
        {
          model: Role,
          as: 'role',
          attributes: ['name']
        }
      ]
    })

    return users.map(u => ({
      id: u.id,
      name: u.username || 'Unknown',
      email: u.email,
      role: u.role?.name?.toUpperCase() || 'USER',
      status: 'Active'
    }))
  },

  // ================= CREATE USER =================
  async create(data) {
    if (!data.password) {
      throw new Error('Password is required')
    }

    const roleId = resolveRoleId(data.role, ROLES.USER)
    const hashedPassword = await bcrypt.hash(data.password, 10)

    const user = await User.create({
      username: data.name,
      email: data.email,
      password: hashedPassword,
      roleId
    })

    return {
      id: user.id,
      name: user.username,
      email: user.email,
      role: ROLE_NAMES_BY_ID[user.roleId] || 'USER',
      status: 'Active'
    }
  },

  // ================= UPDATE USER =================
  async update(id, data) {
    const existing = await User.findByPk(id)
    if (!existing) {
      throw new Error('User not found')
    }

    const roleId = resolveRoleId(data.role, existing.roleId)

    // Never leave the system without an administrator.
    if (existing.roleId === ROLES.ADMIN && roleId !== ROLES.ADMIN) {
      const adminCount = await User.count({ where: { roleId: ROLES.ADMIN } })
      if (adminCount === 1) {
        throw new Error('Cannot change the role of the last admin')
      }
    }

    const updateData = { roleId }
    if (data.name) updateData.username = data.name
    if (data.email) updateData.email = data.email

    // update password ONLY if provided
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10)
    }

    await User.update(updateData, { where: { id } })

    return true
  },

  // ================= DELETE USER =================
  async remove(id) {
    const user = await User.findByPk(id)

    if (!user) {
      throw new Error('User not found')
    }

    // Administrator accounts are protected — they can only be deleted directly
    // in the database, never through the admin panel or API.
    if (user.roleId === ROLES.ADMIN) {
      throw new Error('Cannot delete administrator accounts')
    }

    await User.destroy({ where: { id } })

    return true
  }
}
