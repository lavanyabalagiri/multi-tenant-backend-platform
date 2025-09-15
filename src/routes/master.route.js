import express from 'express';
import { getMaster, getMasterDetails } from '../controllers/master.controller.js';

const router = express.Router();

router.get('/summary', getMaster);
router.get('/details', getMasterDetails)
// router.get('/map-data', getAnomalyMapData)

export default router;
