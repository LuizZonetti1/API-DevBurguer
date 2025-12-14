'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) { 
    await queryInterface.createTable('users', { //cria a tabela users
      id: {
        primaryKey: true, //chave primaria
        allowNull: false, //não permite nulo
        type: Sequelize.UUID, //tipo UUID (identificador único universal)
        defaultValue: Sequelize.UUIDV4, //gera um UUID automaticamente 
      },
      name: {
        type: Sequelize.STRING, //tipo string
        allowNull: false, //não permite nulo
      },
      email: {
        type: Sequelize.STRING, //tipo string
        allowNull: false, //não permite nulo
        unique: true, //não permite valores duplicados
      },
      password_hash: {
        type: Sequelize.STRING, //tipo string
        allowNull: false, //não permite nulo
      },
      admin: {
        type: Sequelize.BOOLEAN, //tipo boolean 
        defaultValue: false, //valor padrão false
      },
      created_at: { 
        type: Sequelize.DATE, //tipo date
        allowNull: false, //não permite nulo
      },
      updated_at: { 
        type: Sequelize.DATE, //tipo date
        allowNull: false, //não permite nulo
      },
  });
},

  async down (queryInterface) {
    await queryInterface.dropTable('users');
  }
};
