import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');

// 用户确认清单：只补明确的15个日期和47个年份，不保存来源或说明到球员备注。
// importKey、姓名、完整日期或年份。没有明确时间、现役和现役去世的27人不修改。
const confirmed: ReadonlyArray<readonly [string, string, string | number]> = [
  ['球员总表:141510', '贝利（Pelé）', 1977],
  ['球员总表:5626211', '迭戈·马拉多纳', 1997],
  ['球员总表:108658', '史蒂文·杰拉德', '2016-11-24'],
  ['球员总表:41060321', '安德烈亚斯·布雷默', 1998],
  ['球员总表:65025628', '阿兰·希勒', 2006],
  ['球员总表:41024067', '丹尼斯·劳', '1974-08-26'],
  ['球员总表:41023202', '贾尔马·桑托斯', '1971-01-21'],
  ['球员总表:41043865', '埃德温·范德萨', '2011-05-28'],
  ['球员总表:40002101', '让-马里·普法夫', 1990],
  ['球员总表:2008509', '安东尼奥·卡布里尼', 1991],
  ['球员总表:403445', '阿兰·吉雷瑟', 1988],
  ['球员总表:354', '弗兰克·德波尔', 2006],
  ['球员总表:85075627', '拉斐尔·瓦拉内', '2024-09-25'],
  ['球员总表:41000550', '哈里·格雷格', 1967],
  ['球员总表:2010289', '达尔科·潘采夫', 1997],
  ['球员总表:41043784', '安吉洛·佩鲁济', 2007],
  ['球员总表:41026063', '拉巴赫·马杰尔', 1992],
  ['球员总表:707720', '迭戈·西蒙尼', 2006],
  ['球员总表:8075', '阿伦·博克西奇', '2003-02-01'],
  ['球员总表:7200103', '克里斯蒂安·齐沃', '2014-03-31'],
  ['球员总表:3100476', '加布里埃尔·米利托', 2012],
  ['球员总表:2018770', '埃姆雷·贝罗佐格鲁', 2020],
  ['球员总表:41006304', '塞尔吉奥·利文斯通', 1959],
  ['球员总表:18057398', '努尔丁·奈贝特', 2006],
  ['球员总表:11103', '帕特里克·姆博马', '2005-05-16'],
  ['球员总表:3700138', '德克·库伊特', '2017-05-17'],
  ['球员总表:2003246', '罗比·基恩', '2018-11-28'],
  ['球员总表:1116', '阿尔伯特·费雷尔', 2003],
  ['球员总表:5512281', '迭戈·卢加诺', 2018],
  ['球员总表:3300209', '曼奇尼（Mancini）', '2016-05-16'],
  ['球员总表:3401045', '克里斯蒂安·鲍尔森', 2016],
  ['球员总表:5260012', '路易斯·阿马兰托·佩雷亚', 2015],
  ['球员总表:2018548', '亚历山大·弗雷', 2013],
  ['球员总表:1109', '阿贝拉多（Abelardo）', 2003],
  ['球员总表:91018389', '乔尔·马蒂普', '2024-10-12'],
  ['球员总表:5626709', '阿兰·博格西安', 2003],
  ['球员总表:41040775', '阿兰·史密斯', 1995],
  ['球员总表:41000109', '马克·施瓦泽', 2016],
  ['球员总表:976230', '瑞安·尼尔森', 2013],
  ['球员总表:1200470', '布莱恩·麦克布莱德', 2010],
  ['球员总表:5701910', '车杜里', 2015],
  ['球员总表:93026448', '库尔特·哈姆林', 1972],
  ['球员总表:52', '弗朗哥·巴雷西', 1997],
  ['球员总表:5660995', '乌戈·桑切斯', 1997],
  ['球员总表:2004697', '弗兰克·兰帕德', '2017-02-02'],
  ['球员总表:41011442', '费尔南多·雷东多', 2004],
  ['球员总表:41043757', '加里·莱因克尔', 1994],
  ['球员总表:5114022', '卡斯帕·舒梅切尔', '2026-05-27'],
  ['球员总表:2005565', '加雷斯·索斯盖特', 2006],
  ['球员总表:18003360', '布莱恩·鲁伊斯', 2022],
  ['球员总表:7929', '西里亚科·斯福扎', 2006],
  ['球员总表:6800207', '达马库斯·比斯利', 2019],
  ['球员总表:row-15', '维尔吉尼奥·罗塞塔', 1936],
  ['球员总表:row-19', '卡雷卡（Careca）', 1999],
  ['球员总表:row-28', '丹尼·麦格雷恩', 1988],
  ['球员总表:row-32', '阿尔弗雷多·福尼', 1949],
  ['球员总表:row-39', '阿尔多·塞雷纳', 1993],
  ['球员总表:row-42', '克里斯托弗·梅策尔德', 2013],
  ['球员总表:row-45', '布莱恩·罗伊', 2002],
  ['球员总表:row-66', '路易斯·皮洛特', 1978],
  ['球员总表:row-68', '稻本润一', '2024-12-04'],
  ['球员总表:row-74', '阿莱克斯·詹姆斯', 1937]
];

async function main() {
  const result = await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findMany({ orderBy: { id: 'asc' } });
      assert.equal(confirmed.length, 62);
      assert.equal(confirmed.filter(([, , value]) => typeof value === 'string').length, 15);
      assert.equal(confirmed.filter(([, , value]) => typeof value === 'number').length, 47);
      const plans = confirmed.map(([importKey, name, value]) => {
        const matches = before.filter((row) => row.importKey === importKey);
        assert.equal(matches.length, 1, `${name}匹配须唯一`);
        const player = matches[0];
        assert.equal(player.chineseName, name, '导入标识与姓名须同时匹配');
        const retirementDate = typeof value === 'string' ? Date.parse(`${value}T00:00:00Z`) : null;
        const retirementYear = typeof value === 'number' ? value : null;
        if (retirementDate !== null) {
          assert.ok(Number.isFinite(retirementDate));
          assert.equal(new Date(retirementDate).toISOString().slice(0, 10), value);
        }
        if (retirementYear !== null) {
          assert.ok(
            Number.isInteger(retirementYear) && retirementYear >= 1800 && retirementYear <= 2200
          );
        }
        const data = { retirementDate, retirementYear, retired: true };
        const empty = player.retirementDate === null && player.retirementYear === null;
        const same =
          player.retirementDate === retirementDate && player.retirementYear === retirementYear;
        assert.ok(empty || same, `${name}已有不同的退役时间，停止覆盖`);
        return { player, data, changed: !same || player.retired !== true };
      });
      assert.equal(new Set(plans.map((plan) => plan.player.id)).size, confirmed.length);
      if (verifyOnly)
        assert.ok(
          plans.every((plan) => !plan.changed),
          '退役时间仍有未完成回填'
        );

      if (!validateOnly && !verifyOnly && plans.some((plan) => plan.changed)) {
        const backup = join(tmpdir(), `player-retirement-times-${Date.now()}.json`);
        await writeFile(backup, JSON.stringify(before, null, 2), { flag: 'wx', mode: 0o600 });
        console.log(`修改前球员全字段快照：${backup}`);
        for (const plan of plans.filter((row) => row.changed)) {
          await tx.player.update({ where: { id: plan.player.id }, data: plan.data });
        }
        const after = await tx.player.findMany({ orderBy: { id: 'asc' } });
        assert.equal(after.length, before.length);
        after.forEach((row, index) => {
          const plan = plans.find((item) => item.player.id === row.id);
          assert.deepEqual(
            plan ? { ...row, updatedAt: before[index].updatedAt } : row,
            { ...before[index], ...plan?.data },
            '仅允许回填目标球员退役时间和退役状态；备注、其他字段及非目标球员须完全不变'
          );
        });
      }
      return {
        mode: validateOnly ? '预检' : verifyOnly ? '核验' : '回填',
        totalPlayers: before.length,
        confirmed: plans.length,
        untouched: before.length - plans.length,
        dates: 15,
        years: 47,
        changed: plans.filter((row) => row.changed).length
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 20000 }
  );
  console.log(JSON.stringify(result, null, 2));
}

void runSeed(prisma, main);
