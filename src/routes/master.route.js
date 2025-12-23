import express from 'express';
import { getMaster, getMasterDetails } from '../controllers/master.controller.js';
import { authenticate } from '../utils/authValidate.js';

const router = express.Router();

router.get('/summary', authenticate,  getMaster);
router.get('/details', authenticate, getMasterDetails)
// router.get('/map-data', getAnomalyMapData)

export default router;
