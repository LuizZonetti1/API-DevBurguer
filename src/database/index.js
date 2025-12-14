import mongoose from 'mongoose';
import { Sequelize } from 'sequelize'; //importa o Sequelize
import databaseConfig from '../config/database.cjs'; //importa as configurações do banco de dados
import Category from '../app/models/Category.js'; //importa o model Category
import User from '../app/models/User.js'; //importa o model User
import Product from '../app/models/Products.js'; //importa o model Product

const models = { User, Product, Category }; //objeto com os models

class Database {
	//classe para configurar o banco de dados
	constructor() {
		//construtor da classe
		this.init();
		this.mongo();
	}

	init() {
		this.connection = new Sequelize(databaseConfig.development); //cria a conexão com o banco de dados

		// Inicializa todos os models primeiro
		Object.values(models).forEach((model) => {
			if (model.init) {
				model.init(this.connection);
			}
		});

		// Depois configura as associações
		Object.values(models).forEach((model) => {
			if (model.associate && typeof model.associate === 'function') {
				model.associate(models);
			}
		});
	}

	mongo() {
		this.mongoConnection = mongoose.connect(
			'mongodb://localhost:27017/devburguer',
		);
	}
}

export default new Database(); //exporta a instância da classe Database
