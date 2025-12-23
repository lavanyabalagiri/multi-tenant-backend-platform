import express from 'express';
import { getAnomaly, getAnomalyDetails, getAnomalyMapData } from '../controllers/anomaly.controller.js';
import { authenticate } from '../utils/authValidate.js';

const router = express.Router();

router.get("/summary", authenticate, getAnomaly);
router.get("/details", authenticate, getAnomalyDetails);
router.get('/map-data', getAnomalyMapData)

export default router;
