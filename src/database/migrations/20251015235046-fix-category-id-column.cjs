'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Remove a coluna com nome incorreto se existir
    try {
      await queryInterface.removeColumn('products', 'category_Id');
    } catch (error) {
      console.log('Coluna category_Id não existe, continuando...');
    }

    // Adiciona a coluna com nome correto apenas se não existir
    try {
      await queryInterface.addColumn('products', 'category_id', {
        type: Sequelize.INTEGER,
        references: {
          model: 'categories',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        allowNull: true,
      });
    } catch (error) {
      console.log('Coluna category_id já existe, continuando...');
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('products', 'category_id');
  }
};
