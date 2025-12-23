import express from 'express';
import cors from 'cors';
import anomalyRoute from './routes/anomaly.route.js';
import masterRoute from './routes/master.route.js';
import clearCache from './utils/clearCache.js';
import userModule from './routes/userModule.js';
import siteRoute from "./routes/sites.route.js";
import dotenv from "dotenv";
dotenv.config();

const app = express();

// Allow all origins
app.use(cors());

app.use(express.json());
app.use('/anomaly', anomalyRoute);
app.use('/master',masterRoute);
app.use('/utils', clearCache);
app.use('/user',userModule)
app.use("/site", siteRoute);

export default app;
