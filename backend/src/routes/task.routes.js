const router = require('express').Router();
const { createTask, listTasks, getTask, updateTask, deleteTask } = require('../controllers/task.controller');
const { createTaskValidation, updateTaskValidation, listTasksValidation } = require('../validators/task.validator');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');

// All task routes require authentication
router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task management (CRUD)
 */

/**
 * @swagger
 * /api/v1/tasks:
 *   get:
 *     summary: List tasks (own tasks for users, all tasks for admins)
 *     tags: [Tasks]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [pending, in_progress, completed, cancelled] }
 *       - in: query
 *         name: priority
 *         schema: { type: string, enum: [low, medium, high] }
 *     responses:
 *       200: { description: Paginated list of tasks }
 */
router.get('/', listTasksValidation, validate, listTasks);

/**
 * @swagger
 * /api/v1/tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string, example: "Build login page" }
 *               description: { type: string }
 *               status: { type: string, enum: [pending, in_progress, completed, cancelled] }
 *               priority: { type: string, enum: [low, medium, high] }
 *               due_date: { type: string, format: date, example: "2025-12-31" }
 *     responses:
 *       201: { description: Task created }
 *       422: { description: Validation error }
 */
router.post('/', createTaskValidation, validate, createTask);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   get:
 *     summary: Get a task by ID
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Task data }
 *       403: { description: Access denied }
 *       404: { description: Task not found }
 */
router.get('/:id', getTask);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               status: { type: string }
 *               priority: { type: string }
 *               due_date: { type: string, format: date }
 *     responses:
 *       200: { description: Task updated }
 *       403: { description: Access denied }
 *       404: { description: Task not found }
 */
router.put('/:id', updateTaskValidation, validate, updateTask);

/**
 * @swagger
 * /api/v1/tasks/{id}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200: { description: Task deleted }
 *       403: { description: Access denied }
 *       404: { description: Task not found }
 */
router.delete('/:id', deleteTask);

module.exports = router;
