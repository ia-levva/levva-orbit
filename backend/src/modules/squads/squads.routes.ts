import { Router } from 'express'
import { authenticate } from '../../middleware/auth.middleware'
import { authorize } from '../../middleware/authorize.middleware'
import { validate } from '../../middleware/validate.middleware'
import {
  CreateSquadSchema,
  ListSquadsQuerySchema,
  SquadIdParamSchema,
  CreateMembershipSchema,
  UpdateMembershipSchema,
  MembershipIdParamSchema,
} from './squads.schema'
import * as squadsController from './squads.controller'

const router = Router()

router.post('/', authenticate, authorize(['ADMIN']), validate(CreateSquadSchema), squadsController.create)
router.get('/', authenticate, authorize(['ADMIN']), validate(ListSquadsQuerySchema, 'query'), squadsController.list)

router.get(
  '/:squadId/memberships',
  authenticate,
  authorize(['ADMIN']),
  validate(SquadIdParamSchema, 'params'),
  squadsController.listMemberships,
)
router.post(
  '/:squadId/memberships',
  authenticate,
  authorize(['ADMIN']),
  validate(SquadIdParamSchema, 'params'),
  validate(CreateMembershipSchema),
  squadsController.createMembership,
)
router.put(
  '/:squadId/memberships/:membershipId',
  authenticate,
  authorize(['ADMIN']),
  validate(MembershipIdParamSchema, 'params'),
  validate(UpdateMembershipSchema),
  squadsController.updateMembership,
)

export default router
