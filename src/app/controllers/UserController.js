import User from "../models/User.js";
import * as Yup from 'yup';
import bcrypt from 'bcrypt';

/*
    store -> criar dados
    index -> listar vários dados
    show -> listar um dado
    update -> atualizar um dado
    delete -> deletar um dado
*/
class UserController {
    async store(req, res) { //método para criar um usuário
        const schema = Yup.object().shape({
            name: Yup.string().required(),
            email: Yup.string().email().required(),
            password: Yup.string().min(6).required(),
            admin: Yup.boolean(),
        });

        try {
            schema.validateSync(req.body, { abortEarly: false, strict: true }); // Validação dos dados de entrada
        } catch (err) {
            return res.status(400).json({ error: err.errors });
        }

        try {
            const { name, email, password, admin } = req.body;

            // Verificar se o email já existe
            const existingUser = await User.findOne({ where: { email } });
            if (existingUser) {
                return res.status(400).json({ error: 'Email already taken!' });
            }

            // Hash da senha
            const password_hash = await bcrypt.hash(password, 10);

            // Criação do usuário
            const user = await User.create({
                name,
                email,
                password_hash,
                admin: admin || false,
            });

            return res.status(201).json({ // Retorna os dados do usuário criado
                id: user.id,
                name: user.name,
                email: user.email,
                admin: user.admin,
            });

        } catch (error) {
            console.error('Erro ao criar usuário:', error);
            return res.status(500).json({
                error: 'Erro interno do servidor',
                details: error.message
            });
        }
    }
}

export default new UserController();