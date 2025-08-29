// import { getClientDb } from '../db/clientDb.js';
// import { mainDb } from '../config/seekrightdb.js';

// export const addAudit = async (req, res) => {
//   const { site_id, auditData } = req.body;

//   try {
//     // 1️⃣ Get client DB name from main DB
//     const result = await mainDb.query(
//       'SELECT db_name FROM sites WHERE site_id = $1',
//       [site_id]
//     );

//     if (result.rowCount === 0) {
//       return res.status(404).json({ message: 'Site not found' });
//     }

//     const clientDbName = result.rows[0].db_name;

//     // 2️⃣ Connect to client DB dynamically
//     const clientDb = await getClientDb(clientDbName);

//     // 3️⃣ Insert audit record
//     await clientDb.query(
//       'INSERT INTO anomaly_audit (field1, field2) VALUES ($1, $2)',
//       [auditData.field1, auditData.field2]
//     );

//     // 4️⃣ Close client DB connection
//     await clientDb.end();

//     res.status(201).json({ message: 'Audit added successfully' });

//   } catch (error) {
//     console.error('Error adding audit:', error);
//     res.status(500).json({ message: 'Internal Server Error' });
//   }
// };
