'use strict';

const bcrypt = require('bcrypt');

// Adds the two management roles plus demo logins. This runs after the original
// role/user seeders, so it works on both a fresh database and an existing one.
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    await queryInterface.bulkInsert(
      'roles',
      [
        { name: 'MANAGER', createdAt: now, updatedAt: now },
        { name: 'STAFF', createdAt: now, updatedAt: now },
      ],
      { ignoreDuplicates: true },
    );

    // Look the ids up by name so this still works if the role table already
    // has extra rows and auto-increment ids are not 3 and 4.
    const [rows] = await queryInterface.sequelize.query(
      "SELECT id, name FROM roles WHERE name IN ('MANAGER', 'STAFF')",
    );
    const roleIds = {};
    rows.forEach((row) => {
      roleIds[row.name] = row.id;
    });

    const managerPassword = await bcrypt.hash('manager123', 10);
    const staffPassword = await bcrypt.hash('staff123', 10);

    await queryInterface.bulkInsert(
      'users',
      [
        {
          username: 'manager',
          email: 'manager@gmail.com',
          password: managerPassword,
          roleId: roleIds.MANAGER,
          refreshToken: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          username: 'staff',
          email: 'staff@gmail.com',
          password: staffPassword,
          roleId: roleIds.STAFF,
          refreshToken: null,
          createdAt: now,
          updatedAt: now,
        },
      ],
      { ignoreDuplicates: true },
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('users', {
      email: ['manager@gmail.com', 'staff@gmail.com'],
    });
    await queryInterface.bulkDelete('roles', {
      name: ['MANAGER', 'STAFF'],
    });
  },
};
