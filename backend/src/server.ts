import express from 'express';
import path from 'node:path';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import helmet from 'helmet';
import cors from 'cors';
import { env, isProduction } from './config';
import { pool } from './db';
import { authRouter } from './routes/auth';
import { departmentsRouter } from './routes/departments';
import { usersRouter } from './routes/users';
import { financeRouter } from './routes/finance';
import { financeFeesRouter } from './routes/finance-fees';
import { studentsRouter } from './routes/students';
import { academicRouter } from './routes/academic';
import { studentPortalRouter } from './routes/student-portal';
import { certificatesRouter } from './routes/certificates';

const app = express();
const PgSession = connectPgSimple(session);

if (isProduction) app.set('trust proxy', 1);

// The current UI is a single HTML file with inline JS/CSS. Keep it same-origin
// with the API; this explicit CSP permits those existing inline blocks.
// Replace unsafe-inline with nonce/hash policies when the UI is modularised.
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      fontSrc: ["'self'", 'data:', 'https:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      frameAncestors: ["'none'"]
    }
  }
}));
app.use(cors({
  origin: env.APP_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));
app.use(express.json({ limit: '1mb' }));

// SameSite=Lax plus exact Origin validation for every state-changing request.
// Missing Origin is rejected too: accepting it would leave a CSRF bypass for
// cookie-authenticated endpoints. Browser clients must use the configured UI origin.
app.use((req, res, next) => {
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    const origin = req.get('origin');
    if (origin !== env.APP_ORIGIN) {
      return res.status(403).json({ error: 'ORIGIN_NOT_ALLOWED' });
    }
  }
  next();
});

app.use(session({
  name: env.SESSION_COOKIE_NAME,
  store: new PgSession({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: true
  }),
  secret: env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 30 * 60 * 1000
  }
}));

// Serve only the application entry point. Never expose the repository tree.
app.get('/', (_req, res, next) => {
  res.sendFile(path.resolve(process.cwd(), '..', 'index.html'), (error) => {
    if (error) next(error);
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({ status: 'error', database: 'unavailable' });
  }
});
app.use('/api/auth', authRouter);
app.use('/api/departments', departmentsRouter);
app.use('/api/users', usersRouter);
app.use('/api/finance/fees', financeFeesRouter);
app.use('/api/finance', financeRouter);
app.use('/api/students', studentsRouter);
app.use('/api/academic', academicRouter);
app.use('/api/student-portal', studentPortalRouter);
app.use('/api/certificates', certificatesRouter);

app.use((_req, res) => res.status(404).json({ error: 'NOT_FOUND' }));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled API error', error);
  res.status(500).json({ error: 'INTERNAL_SERVER_ERROR' });
});

app.listen(env.PORT, () => {
  console.log(`NEMAHAI API listening on port ${env.PORT}`);
});
