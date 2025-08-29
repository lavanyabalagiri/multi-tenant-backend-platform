import express from 'express';
// import auditRoutes from './routes/audit.route.js';
import anomalyRoute from './routes/anomaly.route.js';


const app = express();

app.use(express.json());
// app.use('/audits', auditRoutes);
app.use('/anomaly', anomalyRoute)

export default app;
