const router = require('express').Router();
const c = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');

const employee = authorize('EMPLOYEE');
const manager = authorize('MANAGER');
router.use(protect); // every leave route needs a valid JWT

router.post('/apply', employee, c.apply);
router.get('/my-leaves', employee, c.myLeaves);
router.get('/balance', employee, c.balance);
router.get('/all', manager, c.all);
router.get('/employees', manager, c.employees);
router.patch('/:id/approve', manager, c.approve);
router.patch('/:id/reject', manager, c.reject);

module.exports = router;
