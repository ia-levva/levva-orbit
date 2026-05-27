import { Request, Response, NextFunction } from 'express'
import { squadsService } from './squads.service'
import type {
  CreateSquadDto,
  ListSquadsQuery,
  SquadIdParam,
  CreateMembershipDto,
  UpdateMembershipDto,
  MembershipIdParam,
} from './squads.schema'

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const dto = req.body as CreateSquadDto
    const squad = await squadsService.createSquad(dto)
    res.status(201).json({ data: squad })
  } catch (err) {
    next(err)
  }
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const query = req.query as unknown as ListSquadsQuery
    const page = Math.max(1, Number(query.page ?? 1))
    const pageSize = Math.min(100, Math.max(1, Number(query.pageSize ?? 20)))
    const result = await squadsService.listSquads(page, pageSize)
    res.status(200).json(result)
  } catch (err) {
    next(err)
  }
}

export async function listMemberships(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { squadId } = req.params as unknown as SquadIdParam
    const result = await squadsService.listMemberships(squadId)
    res.status(200).json({ data: result })
  } catch (err) {
    next(err)
  }
}

export async function createMembership(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { squadId } = req.params as unknown as SquadIdParam
    const dto = req.body as CreateMembershipDto
    const actorId = req.user!.id
    const result = await squadsService.createMembership(squadId, dto, actorId)
    res.status(201).json({ data: result })
  } catch (err) {
    next(err)
  }
}

export async function updateMembership(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { squadId, membershipId } = req.params as unknown as MembershipIdParam
    const dto = req.body as UpdateMembershipDto
    const actorId = req.user!.id
    const result = await squadsService.updateMembership(squadId, membershipId, dto, actorId)
    res.status(200).json({ data: result })
  } catch (err) {
    next(err)
  }
}
