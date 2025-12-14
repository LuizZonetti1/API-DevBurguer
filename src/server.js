import app from './app.js';
import './database/index.js'; //importa a configuração do banco de dados

app.listen(3001, () => console.log('Server is running on port 3001')); //inicia o servidor na porta 3001
