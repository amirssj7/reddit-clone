import express, { Request, Response } from 'express';
import cors from 'cors';
import routes from './routes';
import postVoteRoutes from './modules/votes/postVote.routes';

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: ["http://localhost:5173", "http://localhost:5174"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  credentials: true,
}));


// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({ ok: true });
});

// Routes
app.use('/api', routes);
app.use('/api/votes', postVoteRoutes);

export default app;

