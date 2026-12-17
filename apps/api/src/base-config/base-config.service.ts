import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { resolvePagination } from '../common/pagination.js';
import { PrismaService } from '../database/prisma.service.js';
import type { BaseConfigBody, BaseConfigQuery, BaseConfigType } from './base-config.types.js';

const SUPPORTED_TYPES = new Set<BaseConfigType>([
  'confederations',
  'positions',
  'player-types',
  'potential-ranges',
  'ethnicities',
  'hair-colors',
  'preferred-feet',
  'cities'
]);

@Injectable()
export class BaseConfigService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(type: BaseConfigType, query: BaseConfigQuery) {
    this.assertType(type);
    const pagination = resolvePagination(query);
    const keyword = this.cleanKeyword(query.keyword);
    const missingPlayerCount = await this.getMissingPlayerCount(type);

    switch (type) {
      case 'confederations': {
        const where: Prisma.ConfederationWhereInput = keyword
          ? {
              OR: [
                { uid: { contains: keyword, mode: 'insensitive' } },
                { code: { contains: keyword, mode: 'insensitive' } },
                { name: { contains: keyword, mode: 'insensitive' } }
              ]
            }
          : {};
        const [items, total] = await this.prisma.$transaction([
          this.prisma.confederation.findMany({
            where,
            include: { _count: { select: { countries: true, clubs: true, players: true } } },
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            skip: pagination.skip,
            take: pagination.take
          }),
          this.prisma.confederation.count({ where })
        ]);

        return {
          items: items.map(({ _count, ...item }) => ({
            ...item,
            countryCount: _count.countries,
            clubCount: _count.clubs,
            playerCount: _count.players
          })),
          missingPlayerCount,
          page: pagination.page,
          pageSize: pagination.pageSize,
          total
        };
      }
      case 'positions': {
        const where: Prisma.PositionWhereInput = keyword
          ? {
              OR: [
                { code: { contains: keyword, mode: 'insensitive' } },
                { name: { contains: keyword, mode: 'insensitive' } },
                { group: { contains: keyword, mode: 'insensitive' } },
                { description: { contains: keyword, mode: 'insensitive' } }
              ]
            }
          : {};
        const [items, total] = await this.prisma.$transaction([
          this.prisma.position.findMany({
            where,
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            skip: pagination.skip,
            take: pagination.take
          }),
          this.prisma.position.count({ where })
        ]);
        const counts = await this.prisma.player.groupBy({
          by: ['primaryRole'],
          where: { primaryRole: { in: items.map((item) => item.code) } },
          _count: { _all: true }
        });
        const countByCode = new Map(counts.map((row) => [row.primaryRole, row._count._all]));

        return {
          items: items.map((item) => ({ ...item, playerCount: countByCode.get(item.code) ?? 0 })),
          missingPlayerCount,
          page: pagination.page,
          pageSize: pagination.pageSize,
          total
        };
      }
      case 'player-types': {
        const where = this.buildNamedWhere<Prisma.PlayerTypeWhereInput>(keyword);
        const [items, total] = await this.prisma.$transaction([
          this.prisma.playerType.findMany({
            where,
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            skip: pagination.skip,
            take: pagination.take
          }),
          this.prisma.playerType.count({ where })
        ]);

        return { items, page: pagination.page, pageSize: pagination.pageSize, total };
      }
      case 'potential-ranges': {
        const where = this.buildNamedWhere<Prisma.PotentialRangeWhereInput>(keyword);
        const [items, total] = await this.prisma.$transaction([
          this.prisma.potentialRange.findMany({
            where,
            orderBy: [{ sortOrder: 'asc' }, { code: 'asc' }],
            skip: pagination.skip,
            take: pagination.take
          }),
          this.prisma.potentialRange.count({ where })
        ]);

        return { items, page: pagination.page, pageSize: pagination.pageSize, total };
      }
      case 'ethnicities': {
        const where = this.buildNamedWhere<Prisma.EthnicityWhereInput>(keyword);
        const [items, total] = await this.prisma.$transaction([
          this.prisma.ethnicity.findMany({
            where,
            include: { _count: { select: { players: true } } },
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            skip: pagination.skip,
            take: pagination.take
          }),
          this.prisma.ethnicity.count({ where })
        ]);

        return {
          items: this.withPlayerCounts(items),
          missingPlayerCount,
          page: pagination.page,
          pageSize: pagination.pageSize,
          total
        };
      }
      case 'hair-colors': {
        const where = this.buildNamedWhere<Prisma.HairColorWhereInput>(keyword);
        const [items, total] = await this.prisma.$transaction([
          this.prisma.hairColor.findMany({
            where,
            include: { _count: { select: { players: true } } },
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            skip: pagination.skip,
            take: pagination.take
          }),
          this.prisma.hairColor.count({ where })
        ]);

        return {
          items: this.withPlayerCounts(items),
          missingPlayerCount,
          page: pagination.page,
          pageSize: pagination.pageSize,
          total
        };
      }
      case 'preferred-feet': {
        const where = this.buildNamedWhere<Prisma.PreferredFootWhereInput>(keyword);
        const [items, total] = await this.prisma.$transaction([
          this.prisma.preferredFoot.findMany({
            where,
            include: { _count: { select: { players: true } } },
            orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
            skip: pagination.skip,
            take: pagination.take
          }),
          this.prisma.preferredFoot.count({ where })
        ]);

        return {
          items: this.withPlayerCounts(items),
          missingPlayerCount,
          page: pagination.page,
          pageSize: pagination.pageSize,
          total
        };
      }
      case 'cities': {
        const where: Prisma.CityWhereInput = keyword
          ? {
              OR: [
                { uid: { contains: keyword, mode: 'insensitive' } },
                { name: { contains: keyword, mode: 'insensitive' } },
                { description: { contains: keyword, mode: 'insensitive' } },
                { country: { name: { contains: keyword, mode: 'insensitive' } } }
              ]
            }
          : {};
        const items = await this.prisma.city.findMany({
          where,
          include: {
            _count: { select: { players: true } },
            country: {
              select: {
                id: true,
                uid: true,
                name: true
              }
            }
          }
        });
        // 先按球员数降序，再按UID数值升序，排序后分页以保持跨页顺序。
        items.sort((a, b) => {
          const playerCountDifference = b._count.players - a._count.players;
          if (playerCountDifference) return playerCountDifference;
          const aNumeric = /^\d+$/.test(a.uid);
          const bNumeric = /^\d+$/.test(b.uid);
          if (aNumeric !== bNumeric) return aNumeric ? -1 : 1;
          return (
            a.uid.localeCompare(b.uid, 'en', { numeric: true }) ||
            a.name.localeCompare(b.name, 'zh-Hans-CN') ||
            a.id.localeCompare(b.id)
          );
        });

        return {
          items: this.withPlayerCounts(
            items.slice(pagination.skip, pagination.skip + pagination.take)
          ),
          missingPlayerCount,
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: items.length
        };
      }
    }
  }

  private withPlayerCounts<T extends { _count: { players: number } }>(items: T[]) {
    return items.map(({ _count, ...item }) => ({ ...item, playerCount: _count.players }));
  }

  private async getMissingPlayerCount(type: BaseConfigType) {
    const fields = {
      confederations: 'confederationId',
      ethnicities: 'ethnicityId',
      'hair-colors': 'hairColorId',
      'preferred-feet': 'preferredFootId',
      cities: 'birthCityId'
    } as const;
    if (type in fields) {
      const field = fields[type as keyof typeof fields];
      return this.prisma.player.count({ where: { [field]: null } });
    }
    if (type === 'positions') {
      const positions = await this.prisma.position.findMany({ select: { code: true } });
      return this.prisma.player.count({
        where: {
          OR: [
            { primaryRole: null },
            { primaryRole: { notIn: positions.map((position) => position.code) } }
          ]
        }
      });
    }
    return undefined;
  }

  async create(type: BaseConfigType, body: BaseConfigBody) {
    this.assertType(type);

    try {
      switch (type) {
        case 'confederations':
          return await this.prisma.confederation.create({
            data: this.buildConfederationData(body)
          });
        case 'positions':
          return await this.prisma.position.create({
            data: this.buildPositionData(body)
          });
        case 'player-types':
          return await this.prisma.playerType.create({
            data: this.buildPlayerTypeData(body)
          });
        case 'potential-ranges':
          return await this.prisma.potentialRange.create({
            data: this.buildPotentialRangeData(body)
          });
        case 'ethnicities':
          return await this.prisma.ethnicity.create({
            data: this.buildCommonData(body)
          });
        case 'hair-colors':
          return await this.prisma.hairColor.create({
            data: this.buildCommonData(body)
          });
        case 'preferred-feet':
          return await this.prisma.preferredFoot.create({
            data: this.buildCommonData(body)
          });
        case 'cities':
          return await this.prisma.city.create({
            data: await this.buildCityCreateData(body),
            include: {
              country: {
                select: {
                  id: true,
                  uid: true,
                  name: true
                }
              }
            }
          });
      }
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async update(type: BaseConfigType, id: string, body: BaseConfigBody) {
    this.assertType(type);

    try {
      switch (type) {
        case 'confederations':
          return await this.prisma.confederation.update({
            where: { id },
            data: this.buildConfederationData(body)
          });
        case 'positions':
          return await this.prisma.position.update({
            where: { id },
            data: this.buildPositionData(body)
          });
        case 'player-types':
          return await this.prisma.playerType.update({
            where: { id },
            data: this.buildPlayerTypeData(body)
          });
        case 'potential-ranges':
          return await this.prisma.potentialRange.update({
            where: { id },
            data: this.buildPotentialRangeData(body)
          });
        case 'ethnicities':
          return await this.prisma.ethnicity.update({
            where: { id },
            data: this.buildCommonData(body)
          });
        case 'hair-colors':
          return await this.prisma.$transaction(async (tx) => {
            const color = await tx.hairColor.update({
              where: { id },
              data: this.buildCommonData(body)
            });
            await tx.player.updateMany({
              where: { hairColorId: id },
              data: { hairColor: color.name }
            });
            return color;
          });
        case 'preferred-feet':
          return await this.prisma.preferredFoot.update({
            where: { id },
            data: this.buildCommonData(body)
          });
        case 'cities':
          return await this.prisma.city.update({
            where: { id },
            data: await this.buildCityUpdateData(body),
            include: {
              country: {
                select: {
                  id: true,
                  uid: true,
                  name: true
                }
              }
            }
          });
      }
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  async remove(type: BaseConfigType, id: string) {
    this.assertType(type);

    try {
      return await this.prisma.$transaction(
        async (tx) => {
          await this.assertNoLinkedPlayers(tx, type, id);
          switch (type) {
            case 'confederations':
              await tx.confederation.delete({ where: { id } });
              break;
            case 'positions':
              await tx.position.delete({ where: { id } });
              break;
            case 'player-types':
              await tx.playerType.delete({ where: { id } });
              break;
            case 'potential-ranges':
              await tx.potentialRange.delete({ where: { id } });
              break;
            case 'ethnicities':
              await tx.ethnicity.delete({ where: { id } });
              break;
            case 'hair-colors':
              await tx.hairColor.delete({ where: { id } });
              break;
            case 'preferred-feet':
              await tx.preferredFoot.delete({ where: { id } });
              break;
            case 'cities':
              await tx.city.delete({ where: { id } });
              break;
          }
          return { id };
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      );
    } catch (error) {
      this.handlePrismaError(error);
    }
  }

  private async assertNoLinkedPlayers(
    tx: Prisma.TransactionClient,
    type: BaseConfigType,
    id: string
  ) {
    let where: Prisma.PlayerWhereInput;
    switch (type) {
      case 'confederations':
        where = { confederationId: id };
        break;
      case 'positions': {
        const position = await tx.position.findUnique({ where: { id }, select: { code: true } });
        if (!position) throw new NotFoundException('基础配置不存在。');
        where = { primaryRole: position.code };
        break;
      }
      case 'ethnicities':
        where = { ethnicityId: id };
        break;
      case 'hair-colors':
        where = { hairColorId: id };
        break;
      case 'preferred-feet':
        where = { preferredFootId: id };
        break;
      case 'cities':
        where = { birthCityId: id };
        break;
      default:
        return;
    }
    if (await tx.player.count({ where })) {
      throw new BadRequestException('该配置已绑定球员，请先在球员资料中解绑后再删除。');
    }
  }

  private buildNamedWhere<T>(keyword: string | undefined): T {
    return (
      keyword
        ? {
            OR: [
              { code: { contains: keyword, mode: 'insensitive' } },
              { name: { contains: keyword, mode: 'insensitive' } },
              { description: { contains: keyword, mode: 'insensitive' } }
            ]
          }
        : {}
    ) as T;
  }

  private buildConfederationData(body: BaseConfigBody): Prisma.ConfederationCreateInput {
    const uid = this.requireString(body.uid, '足联 UID 不能为空。');
    const name = this.requireString(body.name, '足联名称不能为空。');

    return {
      uid,
      name,
      code: this.cleanOptionalString(body.code),
      sortOrder: this.toSortOrder(body.sortOrder)
    };
  }

  private buildPositionData(body: BaseConfigBody): Prisma.PositionCreateInput {
    return {
      code: this.requireString(body.code, '位置编码不能为空。'),
      name: this.requireString(body.name, '位置名称不能为空。'),
      group: this.cleanOptionalString(body.group),
      description: this.cleanOptionalString(body.description),
      enabled: body.enabled ?? true,
      sortOrder: this.toSortOrder(body.sortOrder)
    };
  }

  private buildPlayerTypeData(body: BaseConfigBody): Prisma.PlayerTypeCreateInput {
    return {
      code: this.requireString(body.code, '球员类型编码不能为空。'),
      name: this.requireString(body.name, '球员类型名称不能为空。'),
      description: this.cleanOptionalString(body.description),
      enabled: body.enabled ?? true,
      sortOrder: this.toSortOrder(body.sortOrder)
    };
  }

  private buildPotentialRangeData(body: BaseConfigBody): Prisma.PotentialRangeCreateInput {
    return {
      code: this.requireString(body.code, '潜力范围编码不能为空。'),
      name: this.cleanOptionalString(body.name),
      description: this.cleanOptionalString(body.description),
      sortOrder: this.toSortOrder(body.sortOrder)
    };
  }

  private buildCommonData(body: BaseConfigBody): Prisma.EthnicityCreateInput {
    return {
      code: this.requireString(body.code, '编码不能为空。'),
      name: this.requireString(body.name, '名称不能为空。'),
      description: this.cleanOptionalString(body.description),
      sortOrder: this.toSortOrder(body.sortOrder)
    };
  }

  private async buildCityCreateData(
    body: BaseConfigBody
  ): Promise<Prisma.CityUncheckedCreateInput> {
    const uid = this.requireString(body.uid, '城市 UID 不能为空，未知可填 -。');
    const name = this.requireString(body.name, '城市名称不能为空。');
    await this.assertCountry(body.countryId);

    return {
      importKey: this.createCityImportKey(uid, name, body.countryId),
      uid,
      name,
      countryId: this.cleanOptionalString(body.countryId),
      description: this.cleanOptionalString(body.description)
    };
  }

  private async buildCityUpdateData(
    body: BaseConfigBody
  ): Promise<Prisma.CityUncheckedUpdateInput> {
    const uid = this.requireString(body.uid, '城市 UID 不能为空，未知可填 -。');
    const name = this.requireString(body.name, '城市名称不能为空。');
    await this.assertCountry(body.countryId);

    return {
      uid,
      name,
      countryId: this.cleanOptionalString(body.countryId),
      description: this.cleanOptionalString(body.description)
    };
  }

  private async assertCountry(countryId?: string) {
    const cleaned = this.cleanOptionalString(countryId);

    if (!cleaned) {
      return;
    }

    const country = await this.prisma.country.findUnique({
      where: { id: cleaned },
      select: { id: true }
    });

    if (!country) {
      throw new BadRequestException('管理国家不存在。');
    }
  }

  private createCityImportKey(uid: string, name: string, countryId?: string) {
    if (uid === '-') {
      return `manual:city:${countryId ?? 'none'}:${name}:${randomUUID()}`;
    }

    return `manual:city:${countryId ?? 'none'}:${uid}:${name}`;
  }

  private assertType(type: BaseConfigType) {
    if (!SUPPORTED_TYPES.has(type)) {
      throw new BadRequestException('不支持的基础配置类型。');
    }
  }

  private requireString(value: string | undefined, message: string) {
    const cleaned = this.cleanOptionalString(value);

    if (!cleaned) {
      throw new BadRequestException(message);
    }

    return cleaned;
  }

  private cleanOptionalString(value: string | undefined) {
    const cleaned = value?.trim();

    return cleaned ? cleaned : null;
  }

  private cleanKeyword(value: string | undefined) {
    const cleaned = value?.trim();

    return cleaned ? cleaned : undefined;
  }

  private toSortOrder(value: number | undefined) {
    return Number.isFinite(value) ? Number(value) : 0;
  }

  private handlePrismaError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002') {
        throw new BadRequestException('编码或 UID 已存在，请检查后重试。');
      }

      if (error.code === 'P2025') {
        throw new NotFoundException('基础配置不存在。');
      }

      if (error.code === 'P2003') {
        throw new BadRequestException('该基础配置存在关联数据，不能直接删除。');
      }
    }

    throw error;
  }
}
