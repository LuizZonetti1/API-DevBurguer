require('dotenv').config();

const {
    DB_DIALECT = 'postgres',
    DB_HOST = 'localhost',
    DB_PORT = 5432,
    DB_USER = 'postgres',
    DB_PASS = 'postgres',
    DB_NAME = 'devburguer',
} = process.env;

module.exports = {
    development: {
        dialect: DB_DIALECT, //banco de dados
        host: DB_HOST, //servidor do banco de dados
        port: Number(DB_PORT), //porta do banco de dados
        username: DB_USER, //usuario do banco de dados
        password: DB_PASS, //senha do banco de dados
        database: DB_NAME, //nome do banco de dados
        define: {
            timestamps: true, //cria os campos createdAt e updatedAt (data de criação e atualização)
            underscored: true, //usa o padrão snake_case para os nomes dos campos
            underscoredAll: true, //usa o padrão snake_case para os nomes dos campos
        }
    }
}