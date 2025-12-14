
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.createTable('categories', {
       id: {
         type: Sequelize.INTEGER,
         allowNull: false,  
         autoIncrement: true,
         primaryKey: true
       },
       name: {
         type: Sequelize.STRING,
         allowNull: false,
          unique: true
       },
       createdAt: {
         type: Sequelize.DATE,
         allowNull: false,
         field: 'created_at'
       },
       updatedAt: {
         type: Sequelize.DATE,
         allowNull: false,
         field: 'updated_at'
       }
    });
  },

  async down (queryInterface) {
  await queryInterface.dropTable('categories');
  }
};
