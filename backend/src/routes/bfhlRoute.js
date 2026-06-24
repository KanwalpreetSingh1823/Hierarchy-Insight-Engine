import { Router } from 'express';
import { assembleHierarchyPayload } from '../utils/assembleHierarchyPayload.js';

const router = Router();

router.post('/', (req, res, next) => {
  try {
    const { data } = req.body ?? {};

    if (data === undefined) {
      return res.status(400).json({
        error: {
          code: 'MISSING_DATA',
          message: 'Request body must include a "data" field.',
        },
      });
    }

    if (!Array.isArray(data)) {
      return res.status(400).json({
        error: {
          code: 'INVALID_DATA',
          message: 'The "data" field must be an array of relationship strings.',
        },
      });
    }

    for (let i = 0; i < data.length; i += 1) {
      if (typeof data[i] !== 'string') {
        return res.status(400).json({
          error: {
            code: 'INVALID_DATA_ENTRY',
            message: `Entry at index ${i} must be a string.`,
          },
        });
      }
    }

    const payload = assembleHierarchyPayload(data);
    res.json(payload);
  } catch (error) {
    next(error);
  }
});

export default router;
