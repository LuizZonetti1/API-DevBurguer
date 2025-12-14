import 'dotenv/config';
import express from 'express';
import routes from './routes.js';
import './database/index.js'; // Inicializa o banco de dados
import fileRoutesConfig from './config/fileRoutes.cjs';
import cors from 'cors';

const app = express(); //cria a aplicação express 

app.use(cors()); //habilita o CORS
app.use(express.json()); //habilita o uso de JSON no corpo das requisições
app.use(express.urlencoded({ extended: true })); //habilita o uso de dados codificados em URL
app.use('/product-file', fileRoutesConfig); //rota para acessar os arquivos de produtos
app.use('/category-file', fileRoutesConfig); //rota para acessar os arquivos de categorias

app.use(routes); //usa as rotas definidas no arquivo routes.js
export default app;