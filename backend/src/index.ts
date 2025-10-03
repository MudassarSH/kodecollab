import express from 'express'
import http from 'http'
import dotenv from 'dotenv';
dotenv.config();
import cors from 'cors';
import roomRoutes from './routes/room-share.routes';
import prismaDb from './lib/prismaDb';
import userRoutes from './routes/userAuthRoutes';
import cookieParser from 'cookie-parser'
import fileRoutes from './routes/fileRoutes';
import bodyParser from 'body-parser';
import { SandboxToWebsocket } from './terminal/websocket';
import projectRoutes from './routes/projectRoutes';
import profileRoute from './routes/profileRoutes';
import { SetupWebsocketForChat } from './websocket/connection';
import { aiCall, healthCheck } from './controller/ai-endpoints/open-ai.controller';

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(cookieParser());
app.use(express.text());
app.use(cors({
  origin: [
    'https://web-ide-frontned.vercel.app',
    'https://kodecollab.mudassar.dev',
    'https://web-ide-frontned-mudassar-hussains-projects-b9b4d14f.vercel.app',
    'http://localhost:8080',
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie'],
}))

app.use(bodyParser.text());
app.use(bodyParser.json());
const port = 3000

app.get('/', (req, res) => {
  res.send('Hello World!')
})

// Test database connection
async function testConnection() {
  try {
    await prismaDb.$connect();
    console.log('✅ Successfully connected to PostgreSQL database');
  } catch (error) {
    console.error('❌ Error connecting to database:', error);
  } finally {
    await prismaDb.$disconnect();
  }
}

const wServer = http.createServer(app);

SetupWebsocketForChat(wServer);

//Api Routes
app.use('/session', roomRoutes);
app.use('/api/v1/auth', userRoutes);
app.use('/api/v1/profile', profileRoute);
app.use('/api/v1/files', fileRoutes);
app.use('/api/v1/projects', projectRoutes);
app.use('/api/v1/collab', roomRoutes);
app.post('/api/v1/ai', aiCall)
app.get('/api/v1/healthCheck', healthCheck)

SandboxToWebsocket(wServer);

wServer.listen(port, () => {
  testConnection()
  console.log(`Example app listening on port ${port}`)
})
