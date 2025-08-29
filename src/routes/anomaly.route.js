import express from 'express';
import { getAnomaly, getAnomalyDetails, getAnomalyMapData } from '../controllers/anomaly.controller.js';

const router = express.Router();

router.get('/summary', getAnomaly);
router.get('/details', getAnomalyDetails)
router.get('/map-data', getAnomalyMapData)

export default router;
