import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import session from 'express-session';
import bodyParser from 'body-parser';
import passport from 'passport';
import ConnectMongoDBSession from 'connect-mongodb-session';
import path from 'path';
import helmet from 'helmet';
import { fileURLToPath } from 'url';
import fs from 'fs';
import morgan from 'morgan';

import authRouter from './routes/authRoutes.js';
import { connectDB } from './db/db.js';

dotenv.config();

const app = express();

const DEV_PORT = process.env.DEV_PORT;
const PORT = process.env.PORT || DEV_PORT;
const ALLOWED_DOMAINS = [

  'https://ruutchatty.vercel.app',
  'https://ruutchat.vercel.app',
  'http://localhost:1337',
  'https://686539bade32441e008d4a45.webflow-ext.com',
  'https://app.ruut.chat'
];

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ✅ Database connection
connectDB(process.env.MONGO_URI);

// ✅ MongoDB session store
const MongoDBStore = ConnectMongoDBSession(session);
const store = new MongoDBStore({
  uri: process.env.MONGO_URI,
  collection: 'sessions',
  expires: 1000 * 60 * 60 * 24 * 7 // 1 week
});

// ✅ CORS setup
const corsSetup = {
  origin: (origin, callback) => {
    if (!origin || ALLOWED_DOMAINS.includes(origin)) {
      return callback(null, true);
    } else {
      return callback('Domain not supported', false);
    }
  },
  credentials: true,
  allowedHeaders: ['Authorization', 'Content-Type', 'api_access_token', 'client', 'uid'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'OPTIONS']
};

// ✅ Security headers & framing permissions
app.use((req, res, next) => {
  res.removeHeader('X-Frame-Options');
  res.setHeader('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Authorization, Content-Type, api_access_token, client, uid'
  );
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, OPTIONS');
  // res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  // res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  // res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  // res.setHeader('Permissions-Policy', 'interest-cohort=()');
  res.setHeader('X-Frame-Options', 'ALLOWALL'); // ✅ allow iframe embedding
  next();
});

// ✅ Session configuration
const sessionOptions = {
  name: 'auth_session',
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store,
  cookie: {
    secure: true,
    sameSite: 'None',
    httpOnly: true,
    maxAge: 1000 * 60 * 60 * 24 * 7 // 1 week
  }
};

app.set('trust proxy', 1);
app.use(session(sessionOptions));
app.use(cors(corsSetup));
app.use(cookieParser());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(passport.initialize());
app.use(passport.session());
app.use(morgan('common'));

// ✅ Routes
app.use('/webflow', authRouter);

// -------------------------------------------------------
// ✅ STATIC FILES SERVING (React + Webflow Extension)
// -------------------------------------------------------

// 1️⃣ Define build directories
const reactBuildPath = path.join(
  __dirname,
  'webflow-extension',
  'ruut_widget_installation',
  'src',
  'react-app'
);

const webflowPublicPath = path.join(
  __dirname,
  'webflow-extension',
  'ruut_widget_installation',
  'public'
);

// 2️⃣ Serve the React build first (if it exists)
if (fs.existsSync(reactBuildPath)) {
  console.log('✅ Serving React build from:', reactBuildPath);
  app.use(express.static(reactBuildPath));

  app.get('/*', (req, res) => {
    res.sendFile(path.join(reactBuildPath, 'index.html'));
  });
} else {
  // 3️⃣ Fallback: Serve Webflow extension’s public folder
  console.log('⚠️ React build not found — serving Webflow public folder instead.');
  app.use(express.static(webflowPublicPath));

  app.get('/*', (req, res) => {
    res.sendFile(path.join(webflowPublicPath, 'index.html'));
  });
}

// ✅ Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || 'Server Error' });
  next();
});

// ✅ Server start
app.listen(PORT, () => {
  console.log(`🚀 Server listening at PORT ${PORT}`);
});
