import express, { Request, Response, NextFunction } from 'express'
import { PrismaClient } from '@prisma/client'
import swaggerUi from 'swagger-ui-express'
import swaggerJsdoc from 'swagger-jsdoc'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'sua-chave-secreta-aqui'

const app = express()
const prisma = new PrismaClient()
const PORT = 8080

// Middleware de autenticação JWT
const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido' })
  }

  const [, token] = authHeader.split(' ')

  try {
    jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ error: 'Token inválido' })
  }
}

// Configuração do Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Tester',
      version: '1.0.0',
      description: 'API simples com Express, Prisma e TypeScript',
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Servidor de desenvolvimento',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/**/*.ts'],
}

const swaggerSpec = swaggerJsdoc(swaggerOptions)

app.use(express.json())
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

/**
 * @swagger
 * /:
 *   get:
 *     summary: Verifica status da API
 *     description: Retorna o status da API e conexão com o banco de dados
 *     responses:
 *       200:
 *         description: API online e banco conectado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: online
 *                 message:
 *                   type: string
 *                   example: API funcionando com Express + Prisma + TypeScript! 🚀
 *                 database:
 *                   type: string
 *                   example: conectado
 *       500:
 *         description: Erro na conexão com o banco
 */
app.get('/', async (req, res) => {
  try {
    // Testa conexão com o banco
    await prisma.$connect()
    
    res.json({
      status: 'online',
      message: 'API funcionando com Express + Prisma + TypeScript! 🚀',
      database: 'conectado'
    })
  } catch (error) {
    res.status(500).json({
      status: 'erro',
      message: 'Falha na conexão com o banco de dados'
    })
  }
})

/**
 * @swagger
 * /auth/sign-in:
 *   post:
 *     summary: Autenticação de usuário
 *     description: Valida credenciais e retorna um JWT token
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: usuario@email.com
 *               password:
 *                 type: string
 *                 example: minhasenha123
 *     responses:
 *       200:
 *         description: Login realizado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *       401:
 *         description: Credenciais inválidas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: Credenciais inválidas
 */
app.post('/auth/sign-in', async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({ error: 'Email e senha são obrigatórios' })
  }

  const user = await prisma.user.findUnique({
    where: { email }
  })

  if (!user) {
    return res.status(401).json({ error: 'Credenciais inválidas' })
  }

  const passwordMatch = await bcrypt.compare(password, user.password)

  if (!passwordMatch) {
    return res.status(401).json({ error: 'Credenciais inválidas' })
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email },
    JWT_SECRET,
    { expiresIn: '1d' }
  )

  res.json({ token })
})

/**
 * @swagger
 * /fruits:
 *   get:
 *     summary: Lista frutas paginadas
 *     description: Retorna até 1000 frutas por página com ordenação
 *     tags:
 *       - Fruits
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número da página
 *       - in: query
 *         name: orderBy
 *         schema:
 *           type: string
 *           default: id
 *           enum: [id, name, color, price, createdAt, updatedAt]
 *         description: Campo para ordenação
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           default: asc
 *           enum: [asc, desc]
 *         description: Direção da ordenação
 *     responses:
 *       200:
 *         description: Lista de frutas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       name:
 *                         type: string
 *                       color:
 *                         type: string
 *                       price:
 *                         type: integer
 *                 page:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 */
app.get('/fruits', authMiddleware, async (req, res) => {
  const page = Number(req.query.page) || 1
  const orderBy = (req.query.orderBy as string) || 'id'
  const order = (req.query.order as 'asc' | 'desc') || 'asc'
  const LIMIT = 1000

  const [data, total] = await Promise.all([
    prisma.fruit.findMany({
      skip: (page - 1) * LIMIT,
      take: LIMIT,
      orderBy: { [orderBy]: order }
    }),
    prisma.fruit.count()
  ])

  const totalPages = Math.ceil(total / LIMIT)

  res.json({ data, page, totalPages })
})

/**
 * @swagger
 * /cords:
 *   get:
 *     summary: Lista vendas paginadas
 *     description: Retorna até 1000 registros de vendas por página com ordenação
 *     tags:
 *       - Cords
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Número da página
 *       - in: query
 *         name: orderBy
 *         schema:
 *           type: string
 *           default: id
 *           enum: [id, fruitName, color, quantity, unitPrice, total, lat, lng, soldAt, createdAt, updatedAt]
 *         description: Campo para ordenação
 *       - in: query
 *         name: order
 *         schema:
 *           type: string
 *           default: asc
 *           enum: [asc, desc]
 *         description: Direção da ordenação
 *     responses:
 *       200:
 *         description: Lista de vendas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: integer
 *                       fruitName:
 *                         type: string
 *                       color:
 *                         type: string
 *                       quantity:
 *                         type: integer
 *                       unitPrice:
 *                         type: integer
 *                       total:
 *                         type: integer
 *                       lat:
 *                         type: number
 *                       lng:
 *                         type: number
 *                       soldAt:
 *                         type: string
 *                         format: date-time
 *                 page:
 *                   type: integer
 *                 totalPages:
 *                   type: integer
 */
app.get('/cords', authMiddleware, async (req, res) => {
  const page = Number(req.query.page) || 1
  const orderBy = (req.query.orderBy as string) || 'id'
  const order = (req.query.order as 'asc' | 'desc') || 'asc'
  const LIMIT = 1000

  const [data, total] = await Promise.all([
    prisma.cord.findMany({
      skip: (page - 1) * LIMIT,
      take: LIMIT,
      orderBy: { [orderBy]: order }
    }),
    prisma.cord.count()
  ])

  const totalPages = Math.ceil(total / LIMIT)

  res.json({ data, page, totalPages })
})

process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})

app.listen(PORT, () => {
  console.log(`
  ╔═══════════════════════════════════════════╗
  ║   🚀 Servidor rodando na porta ${PORT}    ║
  ║   📡 http://localhost:${PORT}             ║
  ║   📚 http://localhost:${PORT}/docs        ║
  ╚═══════════════════════════════════════════╝
  `)
})

