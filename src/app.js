import express from 'express';
import cors from 'cors';
import anomalyRoute from './routes/anomaly.route.js';
import masterRoute from './routes/master.route.js';

const app = express();

// Allow all origins
app.use(cors());

app.use(express.json());
app.use('/anomaly', anomalyRoute);
app.use('/master',masterRoute);

export default app;
