'use strict';

// The original create-brand migration misspelled `description` as `descrpition`,
// while the Sequelize model expects `description`. Rename it in existing databases.
// Fresh databases already get the correct column from the fixed create migration,
// so this migration is a no-op there.
module.exports = {
  async up(queryInterface) {
    const columns = await queryInterface.describeTable('brands');
    if (columns.descrpition && !columns.description) {
      await queryInterface.renameColumn('brands', 'descrpition', 'description');
    }
  },

  async down(queryInterface) {
    const columns = await queryInterface.describeTable('brands');
    if (columns.description && !columns.descrpition) {
      await queryInterface.renameColumn('brands', 'description', 'descrpition');
    }
  },
};
