import { Body, Controller, Delete, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PlayersService } from './players.service.js';
import type {
  PlayerAwardRecipientPayload,
  PlayerHonorPayload,
  PlayerHonorSummaryQuery,
  PlayerListQuery,
  PlayerPaAdjustmentBatchPayload,
  PlayerPaEvaluationPayload,
  PlayerPaEvaluationQuery,
  PlayerPayload,
  PlayerWorkshopPayload,
  PlayerTeamHonorPayload,
  SavePlayerAwardRecipientGroupBody,
  SavePlayerCareersBody,
  SavePlayerTeamHonorGroupBody,
  TeamHonorStandingOptionQuery
} from './players.types.js';

@ApiTags('players')
@Controller('players')
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @Get()
  @ApiOperation({ summary: '获取球员列表' })
  findAll(@Query() query: PlayerListQuery) {
    return this.playersService.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: '新增球员' })
  create(@Body() body: PlayerPayload) {
    return this.playersService.create(body);
  }

  @Post('workshop')
  @ApiOperation({ summary: '巨星工坊创建球员并保存PA参考值' })
  createFromWorkshop(@Body() body: PlayerWorkshopPayload) {
    return this.playersService.createFromWorkshop(body);
  }

  @Get('team-honor-standings')
  @ApiOperation({ summary: '查询可关联的球队或国家队荣誉结果' })
  findTeamHonorStandingOptions(@Query() query: TeamHonorStandingOptionQuery) {
    return this.playersService.findTeamHonorStandingOptions(query);
  }

  @Get('honor-summary')
  @ApiOperation({ summary: '获取球员荣誉分矩阵汇总' })
  findHonorSummary(@Query() query: PlayerHonorSummaryQuery) {
    return this.playersService.findHonorSummary(query);
  }

  @Get('honor-list-summary')
  @ApiOperation({ summary: '获取球员荣誉清单汇总' })
  findHonorListSummary(@Query() query: PlayerHonorSummaryQuery) {
    return this.playersService.findHonorListSummary(query);
  }

  @Get('pa-evaluations')
  @ApiOperation({ summary: '获取球员 PA 评定列表' })
  findPaEvaluations(@Query() query: PlayerPaEvaluationQuery) {
    return this.playersService.findPaEvaluations(query);
  }

  @Get('pa-adjustments')
  @ApiOperation({ summary: '获取球员 PA 调整矩阵' })
  findPaAdjustments(@Query() query: PlayerPaEvaluationQuery) {
    return this.playersService.findPaAdjustments(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取球员详情' })
  findOne(@Param('id') id: string) {
    return this.playersService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: '编辑球员' })
  update(@Param('id') id: string, @Body() body: PlayerPayload) {
    return this.playersService.update(id, body);
  }

  @Put(':id/pa-evaluation')
  @ApiOperation({ summary: '编辑球员 PA 评定' })
  updatePaEvaluation(@Param('id') id: string, @Body() body: PlayerPaEvaluationPayload) {
    return this.playersService.updatePaEvaluation(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除球员' })
  remove(@Param('id') id: string) {
    return this.playersService.remove(id);
  }

  @Put(':id/careers')
  @ApiOperation({ summary: '保存球员结构化经历' })
  saveCareers(@Param('id') id: string, @Body() body: SavePlayerCareersBody) {
    return this.playersService.saveCareers(id, body);
  }

  @Post(':id/award-recipients')
  @ApiOperation({ summary: '新增或更新球员个人奖项记录' })
  createAwardRecipient(@Param('id') id: string, @Body() body: PlayerAwardRecipientPayload) {
    return this.playersService.createAwardRecipient(id, body);
  }

  @Put(':id/award-recipient-groups')
  @ApiOperation({ summary: '按奖项批量保存球员个人奖项记录' })
  saveAwardRecipientGroup(
    @Param('id') id: string,
    @Body() body: SavePlayerAwardRecipientGroupBody
  ) {
    return this.playersService.saveAwardRecipientGroup(id, body);
  }

  @Put(':id/award-recipients/:recipientId')
  @ApiOperation({ summary: '编辑球员个人奖项记录' })
  updateAwardRecipient(
    @Param('id') id: string,
    @Param('recipientId') recipientId: string,
    @Body() body: PlayerAwardRecipientPayload
  ) {
    return this.playersService.updateAwardRecipient(id, recipientId, body);
  }

  @Delete(':id/award-recipients/:recipientId')
  @ApiOperation({ summary: '删除球员个人奖项记录' })
  removeAwardRecipient(@Param('id') id: string, @Param('recipientId') recipientId: string) {
    return this.playersService.removeAwardRecipient(id, recipientId);
  }

  @Get(':id/team-honors')
  @ApiOperation({ summary: '获取球员关联团队荣誉' })
  findTeamHonors(@Param('id') id: string) {
    return this.playersService.findTeamHonors(id);
  }

  @Post(':id/team-honors')
  @ApiOperation({ summary: '新增或更新球员关联团队荣誉' })
  createTeamHonor(@Param('id') id: string, @Body() body: PlayerTeamHonorPayload) {
    return this.playersService.createTeamHonor(id, body);
  }

  @Put(':id/team-honor-groups')
  @ApiOperation({ summary: '事务保存逐届团队荣誉' })
  saveTeamHonorGroup(@Param('id') id: string, @Body() body: SavePlayerTeamHonorGroupBody) {
    return this.playersService.saveTeamHonorGroup(id, body);
  }

  @Put(':id/team-honors/:honorId')
  @ApiOperation({ summary: '编辑球员关联团队荣誉' })
  updateTeamHonor(
    @Param('id') id: string,
    @Param('honorId') honorId: string,
    @Body() body: PlayerTeamHonorPayload
  ) {
    return this.playersService.updateTeamHonor(id, honorId, body);
  }

  @Delete(':id/team-honors/:honorId')
  @ApiOperation({ summary: '删除球员关联团队荣誉' })
  removeTeamHonor(@Param('id') id: string, @Param('honorId') honorId: string) {
    return this.playersService.removeTeamHonor(id, honorId);
  }

  @Get(':id/honors')
  @ApiOperation({ summary: '获取球员个人成就' })
  findPlayerHonors(@Param('id') id: string) {
    return this.playersService.findPlayerHonors(id);
  }

  @Post(':id/honors')
  @ApiOperation({ summary: '新增球员个人成就' })
  createPlayerHonor(@Param('id') id: string, @Body() body: PlayerHonorPayload) {
    return this.playersService.createPlayerHonor(id, body);
  }

  @Put(':id/honors/:honorId')
  @ApiOperation({ summary: '编辑球员个人成就' })
  updatePlayerHonor(
    @Param('id') id: string,
    @Param('honorId') honorId: string,
    @Body() body: PlayerHonorPayload
  ) {
    return this.playersService.updatePlayerHonor(id, honorId, body);
  }

  @Delete(':id/honors/:honorId')
  @ApiOperation({ summary: '删除球员个人成就' })
  removePlayerHonor(@Param('id') id: string, @Param('honorId') honorId: string) {
    return this.playersService.removePlayerHonor(id, honorId);
  }

  @Post('pa-adjustments/batches')
  @ApiOperation({ summary: '创建球员 PA 调整批次' })
  createPaAdjustmentBatch(@Body() body: PlayerPaAdjustmentBatchPayload) {
    return this.playersService.createPaAdjustmentBatch(body);
  }
}
