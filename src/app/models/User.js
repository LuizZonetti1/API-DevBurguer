import Sequelize, { Model } from 'sequelize';

class User extends Model {
	//cria a classe User que extende Model do sequelize

	static init(sequelize) {
		//método estático init que recebe a conexão com o banco de dados
		super.init( 
            {
                //chama o método init da classe pai Model
                id: {
					type: Sequelize.UUID,
					defaultValue: Sequelize.UUIDV4,
					primaryKey: true,
				},
				name: Sequelize.STRING, //define o campo name como string
				email: Sequelize.STRING, //define o campo email como string
				password_hash: Sequelize.STRING, //define o campo password_hash como string
				admin: Sequelize.BOOLEAN, //define o campo admin como boolean
			},
			{
				sequelize, //passa a conexão com o banco de dados
                tableName: 'users', //define o nome da tabela como users
				timestamps: true, //habilita created_at e updated_at
				underscored: true, //usa snake_case para os nomes dos campos
			},
		);
		return this;
	}
}

export default User; //exporta a classe User