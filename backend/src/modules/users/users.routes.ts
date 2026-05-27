import { Router } from 'express'
import { authenticate } from '../../middleware/auth.middleware'
import { authorize } from '../../middleware/authorize.middleware'
import { validate } from '../../middleware/validate.middleware'
import { CreateUserSchema, UpdateUserSchema, UserIdParamSchema, ListUsersQuerySchema } from './users.schema'
import * as usersController from './users.controller'

const router = Router()

router.post('/', authenticate, authorize(['ADMIN']), validate(CreateUserSchema), usersController.create)
router.get('/', authenticate, authorize(['ADMIN']), validate(ListUsersQuerySchema, 'query'), usersController.list)
router.put(
  '/:userId',
  authenticate,
  authorize(['ADMIN']),
  validate(UserIdParamSchema, 'params'),
  validate(UpdateUserSchema),
  usersController.update,
)

export default router
