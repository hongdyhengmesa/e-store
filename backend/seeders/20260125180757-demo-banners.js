'use strict'

module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('banners', [
      {
        title: 'Big Sale 50%',
        image_url: '1769449477564-92837254.jpg',
        link: '/products',
        status: 'active',
        position: 1,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'New Arrivals',
        image_url: '1769454060081-674337341.jpg',
        link: '/new',
        status: 'active',
        position: 2,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        title: 'Clearance',
        image_url: '1769454116981-33906283.jpg',
        link: '/sale',
        status: 'inactive',
        position: 3,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ])
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('banners', null, {})
  }
}
