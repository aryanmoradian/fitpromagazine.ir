import adminAuth from '../middlewares/adminAuth.middleware.js';
import {
  loginAdmin,
  verifySecurityCode,
  changeSecurityCode
} from '../controllers/admin.controller.js';

router.post('/login', loginAdmin);
router.post('/verify-security-code', verifySecurityCode);

// 🔐 تغییر کد امنیتی (محافظت شده)
router.post(
  '/change-security-code',
  adminAuth,
  changeSecurityCode
);
