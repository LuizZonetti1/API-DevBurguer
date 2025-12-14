import { Router } from 'express';
import UserController from './app/controllers/UserController.js';
import SessionsController from './app/controllers/SessionsController.js';
import ProductsController from './app/controllers/ProductsController.js';
import multer from 'multer';
import multerConfig from './config/multer.cjs';
import authMiddleware from './app/middlewares/auth.js';
import CategoryController from './app/controllers/CategoryController.js';
import adminMiddleware from './app/middlewares/admin.js';
import OrdersController from './app/controllers/OrdersController.js';
import CreatePaymentIntentController from './app/controllers/stripe/CreatePaymentIntentController.js';

const routes = new Router();

const upload = multer(multerConfig);

// metodos http: get, post, put, delete
routes.post('/users', UserController.store);
routes.post('/sessions', SessionsController.store);

routes.use(authMiddleware); //aplica o middleware de autenticação para as rotas abaixo
routes.post(
	'/products',
	adminMiddleware,
	upload.single('file'),
	ProductsController.store,
);
routes.put(
	'/products/:id',
	adminMiddleware,
	upload.single('file'),
	ProductsController.update,
);
routes.get('/products', ProductsController.index);

routes.post(
	'/categories',
	adminMiddleware,
	upload.single('file'),
	CategoryController.store,
);
routes.put(
	'/categories/:id',
	adminMiddleware,
	upload.single('file'),
	CategoryController.update,
);
routes.get('/categories', CategoryController.index);

routes.post('/orders', OrdersController.store);
routes.get('/orders', OrdersController.index);
routes.put('/orders/:id', adminMiddleware, OrdersController.update);

routes.post("/create-payment-intent", CreatePaymentIntentController.store)

export default routes;
