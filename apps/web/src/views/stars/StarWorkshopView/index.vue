<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  CitySelect,
  ClubSelect,
  CountrySelect,
  EthnicitySelect,
  HairColorSelect,
  PlayerTypeSelect,
  PositionSelect,
  PreferredFootSelect
} from '@/components/selects';
import NoDataView from '@/components/NoDataView.vue';
import RetirementTimeInput from '@/components/RetirementTimeInput.vue';
import { hasPlayerRetirementTime } from '@/utils/player-retirement';
import { createWorkshopPlayer } from '@/services/modules/catalog';
import type { PlayerDetail, PlayerPayload } from '@/services/types/catalog';
import { useOptionStore } from '@/stores/options';
import { useAppStore } from '@/stores/app';
import {
  FM_POSITION_MAP,
  fmDateToIso,
  generateFmRegen,
  getFmPosition,
  isoDateToFm,
  matchWorkshopUid,
  parseFmRegen,
  workshopMissingNotes
} from '@/utils/fm-regen';

const router = useRouter();
const options = useOptionStore();
const appStore = useAppStore();
const codeInput = ref('');
const generatedCode = ref('');
const loading = ref(false);
const ready = ref(false);
const parsing = ref(false);
const saving = ref(false);
const error = ref('');
const parseError = ref('');
const loadError = ref('');
const savedPlayer = ref<PlayerDetail | null>(null);
const requestId = ref(crypto.randomUUID());

function emptyDraft() {
  return {
    uid: '-',
    chineseName: '',
    englishName: '',
    firstName: '',
    commonName: '',
    lastName: '',
    birthDate: '',
    deathDate: '',
    retirementDate: '',
    retirementYear: null as number | null,
    nationUid: '',
    countryId: '',
    nationalityIds: [] as string[],
    birthCountryId: '',
    birthCityUid: '',
    birthCityId: '',
    clubUid: '',
    initialClubId: '',
    clubId: '',
    ethnicityId: '',
    hairColorId: '',
    preferredFootId: '',
    playerTypeId: '',
    skinTone: undefined as number | undefined,
    height: undefined as number | undefined,
    weight: undefined as number | undefined,
    shirtNumber: '',
    primaryRole: '',
    positions: '',
    reincarnationPa: '',
    superDiamondPa: '',
    websitePa: '',
    gameCa: '0',
    retired: false,
    externalUrl: '',
    staffRoles: '',
    remark: ''
  };
}
const draft = reactive(emptyDraft());
const missingNotes = computed(() =>
  workshopMissingNotes(
    { nation: draft.nationUid, city: draft.birthCityUid, club: draft.clubUid },
    { nation: draft.countryId, city: draft.birthCityId, club: draft.initialClubId }
  )
);
const ethnicity = computed(() => options.ethnicities.find((row) => row.id === draft.ethnicityId));
const hairColor = computed(() => options.hairColors.find((row) => row.id === draft.hairColorId));
const foot = computed(() => options.preferredFeet.find((row) => row.id === draft.preferredFootId));
const city = computed(() => options.cities.find((row) => row.id === draft.birthCityId));
function fillBirthCountry() {
  draft.birthCountryId = city.value?.countryId ?? city.value?.country?.id ?? '';
}
watch(city, fillBirthCountry);
watch(
  () => hasPlayerRetirementTime(draft),
  (hasTime) => {
    if (hasTime) draft.retired = true;
  }
);
const initialClub = computed(() => options.clubs.find((row) => row.id === draft.initialClubId));
const country = computed(() => options.countries.find((row) => row.id === draft.countryId));
const positionNote = computed(() =>
  draft.primaryRole === 'DMC'
    ? '生成FM代码时使用MC；入库仍保留你选择的DMC。'
    : ['WBL', 'WBR'].includes(draft.primaryRole)
      ? 'FM模板不支持该代表位置，请选择模板支持的位置；多重位置可保留翼卫。'
      : ''
);
const generatedFrom = ref('');
const generationStale = computed(() =>
  Boolean(generatedCode.value && generatedFrom.value !== JSON.stringify(draft))
);

watch(
  () => [draft.firstName, draft.commonName, draft.lastName],
  () => {
    draft.englishName =
      [draft.firstName.trim(), draft.lastName.trim()].filter(Boolean).join(' ') ||
      draft.commonName.trim();
  }
);

async function loadOptions() {
  loading.value = true;
  loadError.value = '';
  const results = await Promise.allSettled([
    options.ensureCountries(),
    options.ensureClubs(),
    options.ensureCities(),
    options.ensurePositions(),
    options.ensureEthnicities(),
    options.ensureHairColors(),
    options.ensurePreferredFeet(),
    options.ensurePlayerTypes()
  ]);
  const failed = results.filter((result) => result.status === 'rejected');
  ready.value = failed.length === 0;
  if (failed.length) loadError.value = '基础资料加载失败，请重试后继续，草稿会保留。';
  loading.value = false;
}

async function confirmReplace() {
  const current = JSON.stringify(draft);
  if (current === JSON.stringify(emptyDraft()) || savedPlayer.value) return true;
  try {
    await ElMessageBox.confirm('这会替换下方当前草稿，尚未入库的修改将被清除。', '替换草稿', {
      confirmButtonText: '替换',
      cancelButtonText: '保留草稿',
      type: 'warning'
    });
    return true;
  } catch {
    return false;
  }
}

async function resetDraft() {
  if (!(await confirmReplace())) return;
  Object.assign(draft, emptyDraft());
  requestId.value = crypto.randomUUID();
  savedPlayer.value = null;
  generatedCode.value = '';
  codeInput.value = '';
  error.value = '';
  parseError.value = '';
}

function matchReferences() {
  draft.countryId = matchWorkshopUid(options.countries, draft.nationUid)?.id ?? '';
  draft.birthCityId = matchWorkshopUid(options.cities, draft.birthCityUid)?.id ?? '';
  draft.initialClubId = matchWorkshopUid(options.clubs, draft.clubUid)?.id ?? '';
  draft.nationalityIds = draft.countryId ? [draft.countryId] : [];
  fillBirthCountry();
}

function syncReferenceUid(
  value: string | string[],
  field: 'nationUid' | 'birthCityUid' | 'clubUid'
) {
  const rows =
    field === 'nationUid'
      ? options.countries
      : field === 'birthCityUid'
        ? options.cities
        : options.clubs;
  draft[field] = rows.find((row) => row.id === value)?.uid ?? '';
}

async function parseCode() {
  if (!ready.value || parsing.value || saving.value) return;
  error.value = '';
  parseError.value = '';
  try {
    const record = parseFmRegen(codeInput.value);
    const pickCode = (
      rows: Array<{ id: string; code?: string | null }>,
      code: string,
      label: string
    ) => {
      const item = rows.find((row) => row.code === code);
      if (!item) throw new Error(`基础配置中缺少${label}编码${code}，请补充后再解析。`);
      return item.id;
    };
    const next = {
      ...emptyDraft(),
      firstName: record.firstName,
      commonName: record.commonName,
      lastName: record.lastName,
      englishName:
        [record.firstName, record.lastName].filter(Boolean).join(' ') || record.commonName,
      birthDate: fmDateToIso(record.birthDate),
      nationUid: record.nationUid,
      birthCityUid: record.birthCityUid,
      clubUid: record.clubUid,
      ethnicityId: pickCode(options.ethnicities, record.ethnicityCode, '种族'),
      hairColorId: pickCode(options.hairColors, record.hairColorCode, '发色'),
      preferredFootId: pickCode(options.preferredFeet, record.preferredFootCode, '惯用脚'),
      skinTone: Number(record.skinTone),
      height: Number(record.height),
      weight: Number(record.weight),
      shirtNumber: record.shirtNumber,
      primaryRole: FM_POSITION_MAP[record.position as keyof typeof FM_POSITION_MAP],
      positions: FM_POSITION_MAP[record.position as keyof typeof FM_POSITION_MAP],
      reincarnationPa: record.pa,
      gameCa: record.ca
    };
    if (!(await confirmReplace())) return;
    parsing.value = true;
    Object.assign(draft, next);
    matchReferences();
    savedPlayer.value = null;
    requestId.value = crypto.randomUUID();
    generatedCode.value = '';
    ElMessage.success('已解析为下方草稿，请核对并补充中文名后入库。');
  } catch (cause) {
    parseError.value = cause instanceof Error ? cause.message : '代码解析失败。';
  } finally {
    parsing.value = false;
  }
}

function sourcePaError(value: string, label: string) {
  if (!value.trim()) return '';
  const match = value.trim().match(/^(\d{1,3})(?:\s*[-–—~～至]\s*(\d{1,3}))?$/);
  return !match ||
    Number(match[1]) > 200 ||
    Number(match[2] ?? match[1]) > 200 ||
    Number(match[1]) > Number(match[2] ?? match[1])
    ? `${label}须为0–200的整数或从小到大的区间。`
    : '';
}

async function saveDraft() {
  if (saving.value || savedPlayer.value || !ready.value) return;
  error.value = '';
  if (!draft.chineseName.trim()) {
    error.value = '请先填写球员中文名。';
    return;
  }
  for (const [value, label] of [
    [draft.reincarnationPa, '转世PA'],
    [draft.superDiamondPa, '超钻石PA'],
    [draft.websitePa, '网站PA']
  ]) {
    const message = sourcePaError(value, label);
    if (message) {
      error.value = message;
      return;
    }
  }
  saving.value = true;
  try {
    const player: PlayerPayload = {
      uid: draft.uid.trim() || '-',
      chineseName: draft.chineseName.trim(),
      englishName: draft.englishName.trim() || undefined,
      birthDate: draft.birthDate || undefined,
      deathDate: draft.deathDate || undefined,
      retirementDate: draft.retirementDate || null,
      retirementYear: draft.retirementYear,
      countryId: draft.countryId || undefined,
      nationalityIds: [
        ...new Set([...draft.nationalityIds, ...(draft.countryId ? [draft.countryId] : [])])
      ],
      birthCountryId: draft.birthCountryId || undefined,
      birthCityId: draft.birthCityId || undefined,
      initialClubId: draft.initialClubId || undefined,
      clubId: draft.clubId || undefined,
      primaryRole: draft.primaryRole || undefined,
      positions: draft.positions.trim() || draft.primaryRole || undefined,
      ethnicityId: draft.ethnicityId || undefined,
      hairColorId: draft.hairColorId || undefined,
      preferredFootId: draft.preferredFootId || undefined,
      playerTypeId: draft.playerTypeId || undefined,
      skinTone: draft.skinTone == null ? undefined : String(draft.skinTone),
      height: draft.height ?? null,
      weight: draft.weight ?? null,
      shirtNumber: draft.shirtNumber.trim() || undefined,
      retired: hasPlayerRetirementTime(draft) || draft.retired,
      externalUrl: draft.externalUrl.trim() || undefined,
      staffRoles: draft.staffRoles.trim() || undefined,
      remark: draft.remark.trim() || undefined
    };
    const result = await createWorkshopPlayer({
      requestId: requestId.value,
      player,
      references: {
        reincarnationPa: draft.reincarnationPa,
        superDiamondPa: draft.superDiamondPa,
        websitePa: draft.websitePa
      },
      sourceUids: { nation: draft.nationUid, city: draft.birthCityUid, club: draft.clubUid }
    });
    savedPlayer.value = result.player;
    appStore.refreshPlayerList();
    ElMessage.success(
      result.alreadyCreated
        ? '该草稿已入库，可打开球员详情查看。'
        : '球员已入库，三项PA参考值已同步。'
    );
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '入库失败，草稿已保留，可重试。';
  } finally {
    saving.value = false;
  }
}

function generateCode() {
  error.value = '';
  try {
    const position = getFmPosition(draft.primaryRole);
    if (!position) throw new Error('请选择FM支持的代表位置；WBL、WBR可放在多重位置中。');
    const selectedUid = (
      selected: { uid?: string | null } | undefined,
      raw: string,
      label: string
    ) => {
      const uid = selected?.uid ?? raw.trim();
      if (selected && !/^\d+$/.test(uid))
        throw new Error(`${label}缺少有效UID，请先补全对应资料。`);
      return uid;
    };
    generatedCode.value = generateFmRegen({
      firstName: draft.firstName.trim(),
      commonName: draft.commonName.trim(),
      lastName: draft.lastName.trim(),
      birthDate: isoDateToFm(draft.birthDate),
      nationUid: selectedUid(country.value, draft.nationUid, '国家'),
      favouriteTeamUid: '',
      ethnicityCode: ethnicity.value?.code ?? '',
      hairColorCode: hairColor.value?.code ?? '',
      preferredFootCode: foot.value?.code ?? '',
      skinTone: String(draft.skinTone ?? ''),
      height: String(draft.height ?? ''),
      weight: String(draft.weight ?? ''),
      position,
      shirtNumber: draft.shirtNumber.trim(),
      birthCityUid: selectedUid(city.value, draft.birthCityUid, '城市'),
      ca: draft.gameCa.trim() || '0',
      pa: draft.reincarnationPa.trim(),
      clubUid: selectedUid(initialClub.value, draft.clubUid, '初始俱乐部')
    });
    generatedFrom.value = JSON.stringify(draft);
    ElMessage.success('已根据当前草稿生成FM代码。');
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '代码生成失败。';
  }
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(generatedCode.value);
    ElMessage.success('代码已复制。');
  } catch {
    ElMessage.warning('复制失败，请在代码框中手动选中复制。');
  }
}

onMounted(() => {
  void loadOptions();
});
</script>

<template>
  <section class="page-stack workshop-page">
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2>巨星工坊</h2>
          <p>解析FM代码、编辑球员草稿，或根据草稿生成游戏代码。</p>
        </div>
        <el-button :disabled="saving || parsing" @click="resetDraft">新建草稿</el-button>
      </div>
      <el-input
        v-model="codeInput"
        aria-label="FM球员代码"
        type="textarea"
        :rows="4"
        :maxlength="12000"
        :disabled="saving || parsing"
        placeholder='粘贴 "DETAILED_FUTURE_REGEN" 开头的完整代码，空的 "" 也需要保留'
      />
      <div class="workshop-toolbar">
        <el-button
          type="primary"
          :loading="parsing"
          :disabled="!ready || !codeInput.trim() || saving"
          @click="parseCode"
          >解析代码</el-button
        >
        <span class="workshop-hint">解析后在下方编辑，点击“添加入库”才会保存。</span>
      </div>
      <el-alert v-if="loadError" :title="loadError" type="error" show-icon :closable="false" />
      <el-alert v-if="parseError" :title="parseError" type="error" show-icon :closable="false" />
      <el-button v-if="loadError" :loading="loading" @click="loadOptions"
        >重新加载基础资料</el-button
      >
    </div>

    <div class="panel">
      <div class="panel-header">
        <div>
          <h3>球员资料草稿</h3>
          <p>可直接手动填写；代码中的PA填入“转世”，正式PA在巨星演算中评定。</p>
        </div>
      </div>
      <el-skeleton v-if="loading && !ready" :rows="10" animated />
      <NoDataView v-else-if="!ready" text="基础资料尚未加载，请在上方重试。" />
      <template v-else>
        <el-alert
          v-if="savedPlayer"
          type="success"
          :closable="false"
          show-icon
          title="该草稿已入库，球员资料和PA参考值均已保存。"
        />
        <el-form label-position="top" :disabled="saving || !!savedPlayer" @submit.prevent>
          <h4>姓名与基础资料</h4>
          <div class="workshop-grid">
            <el-form-item label="球员UID"
              ><el-input v-model="draft.uid" placeholder="未知填 -，后续可补充"
            /></el-form-item>
            <el-form-item label="中文名" required
              ><el-input v-model="draft.chineseName" placeholder="添加入库前填写" maxlength="200"
            /></el-form-item>
            <el-form-item label="英文名"
              ><el-input v-model="draft.englishName" maxlength="200"
            /></el-form-item>
            <el-form-item label="名 · First Name"
              ><el-input v-model="draft.firstName" maxlength="100"
            /></el-form-item>
            <el-form-item label="常用名 · Common Name"
              ><el-input v-model="draft.commonName" maxlength="100"
            /></el-form-item>
            <el-form-item label="姓 · Last Name"
              ><el-input v-model="draft.lastName" maxlength="100"
            /></el-form-item>
            <el-form-item label="出生日期"
              ><el-date-picker
                v-model="draft.birthDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择出生日期"
            /></el-form-item>
            <el-form-item label="过世日期"
              ><el-date-picker
                v-model="draft.deathDate"
                type="date"
                value-format="YYYY-MM-DD"
                clearable
                placeholder="在世留空"
            /></el-form-item>
            <el-form-item label="球员类型"
              ><PlayerTypeSelect v-model="draft.playerTypeId" placeholder="请选择球员类型"
            /></el-form-item>
            <el-form-item label="退役时间"
              ><RetirementTimeInput
                v-model:date="draft.retirementDate"
                v-model:year="draft.retirementYear"
            /></el-form-item>
            <el-form-item label="生涯"
              ><el-switch
                v-model="draft.retired"
                :disabled="hasPlayerRetirementTime(draft)"
                active-text="已退役"
                inactive-text="现役"
            /></el-form-item>
          </div>

          <h4>国家、城市与球队</h4>
          <div class="workshop-toolbar">
            <el-button :disabled="saving || !!savedPlayer" @click="matchReferences"
              >按下方UID重新匹配</el-button
            ><span class="workshop-hint"
              >选择国家、城市或初始球队会同步UID；手动修改UID后，点击重新匹配。</span
            >
          </div>
          <div class="workshop-grid">
            <el-form-item label="国籍UID"><el-input v-model="draft.nationUid" /></el-form-item>
            <el-form-item label="代表国籍"
              ><CountrySelect
                v-model="draft.countryId"
                include-hidden
                include-historical
                placeholder="选择对应国家"
                @update:model-value="syncReferenceUid($event, 'nationUid')"
            /></el-form-item>
            <el-form-item label="全部国籍"
              ><CountrySelect
                v-model="draft.nationalityIds"
                multiple
                include-hidden
                include-historical
                placeholder="可补充其他国籍"
            /></el-form-item>
            <el-form-item label="出生城市UID"
              ><el-input v-model="draft.birthCityUid"
            /></el-form-item>
            <el-form-item label="出生城市"
              ><CitySelect
                v-model="draft.birthCityId"
                placeholder="选择对应城市"
                @update:model-value="syncReferenceUid($event, 'birthCityUid')"
            /></el-form-item>
            <el-form-item label="出生国家"
              ><CountrySelect
                v-model="draft.birthCountryId"
                include-hidden
                include-historical
                placeholder="根据出生城市自动回填，也可手动选择"
            /></el-form-item>
            <el-form-item label="初始俱乐部UID"><el-input v-model="draft.clubUid" /></el-form-item>
            <el-form-item label="初始球队"
              ><ClubSelect
                v-model="draft.initialClubId"
                placeholder="选择对应俱乐部"
                @update:model-value="syncReferenceUid($event, 'clubUid')"
            /></el-form-item>
            <el-form-item label="代表球队"
              ><ClubSelect v-model="draft.clubId" placeholder="可另行选择代表球队"
            /></el-form-item>
          </div>
          <div v-if="missingNotes.length" class="workshop-notes">
            <strong>未匹配项（入库时会写入备注）</strong>
            <p v-for="note in missingNotes" :key="note">{{ note }}</p>
          </div>

          <h4>位置与身体资料</h4>
          <div class="workshop-grid">
            <el-form-item label="代表位置"
              ><PositionSelect v-model="draft.primaryRole" placeholder="请选择代表位置" /><span
                v-if="positionNote"
                class="workshop-hint"
                >{{ positionNote }}</span
              ></el-form-item
            >
            <el-form-item label="多重位置"
              ><el-input v-model="draft.positions" placeholder="例如MC、DMC、WBL"
            /></el-form-item>
            <el-form-item label="球衣"
              ><el-input v-model="draft.shirtNumber" placeholder="对应Favourite Number"
            /></el-form-item>
            <el-form-item label="身高（cm）"
              ><el-input-number
                v-model="draft.height"
                :min="1"
                :max="300"
                :precision="0"
                :controls="false"
            /></el-form-item>
            <el-form-item label="体重（kg）"
              ><el-input-number
                v-model="draft.weight"
                :min="1"
                :max="300"
                :precision="0"
                :controls="false"
            /></el-form-item>
            <el-form-item label="肤色（1–20）"
              ><el-input-number
                v-model="draft.skinTone"
                :min="1"
                :max="20"
                :precision="0"
                :controls="false"
            /></el-form-item>
            <el-form-item label="种族"
              ><EthnicitySelect v-model="draft.ethnicityId"
            /></el-form-item>
            <el-form-item label="发色"
              ><HairColorSelect v-model="draft.hairColorId"
            /></el-form-item>
            <el-form-item label="惯用脚"
              ><PreferredFootSelect v-model="draft.preferredFootId" chinese-labels
            /></el-form-item>
          </div>

          <h4>PA来源参考</h4>
          <p class="workshop-hint">
            以下三项入库后直接显示在PA评定对应列，可留空或填写区间。生成FM代码时，转世PA须为一个整数。
          </p>
          <div class="workshop-grid">
            <el-form-item label="转世PA"
              ><el-input
                v-model="draft.reincarnationPa"
                placeholder="代码PA自动填入，如164"
                maxlength="100"
            /></el-form-item>
            <el-form-item label="超钻石PA"
              ><el-input
                v-model="draft.superDiamondPa"
                placeholder="如170或170–175"
                maxlength="100"
            /></el-form-item>
            <el-form-item label="网站PA"
              ><el-input v-model="draft.websitePa" placeholder="如170或170–175" maxlength="100"
            /></el-form-item>
          </div>

          <h4>补充资料</h4>
          <div class="workshop-grid">
            <el-form-item label="担任过职位"
              ><el-input v-model="draft.staffRoles" maxlength="2000"
            /></el-form-item>
            <el-form-item label="资料链接"
              ><el-input v-model="draft.externalUrl" placeholder="https://" maxlength="2000"
            /></el-form-item>
            <el-form-item label="游戏CA（仅用于生成代码）"
              ><el-input v-model="draft.gameCa" placeholder="默认0，入库时不保存"
            /></el-form-item>
          </div>
          <el-form-item label="备注"
            ><el-input v-model="draft.remark" type="textarea" :rows="3" maxlength="12000"
          /></el-form-item>
        </el-form>
        <el-alert v-if="error" :title="error" type="error" show-icon :closable="false" />
        <div class="workshop-toolbar">
          <el-button type="primary" :loading="saving" :disabled="!!savedPlayer" @click="saveDraft"
            >添加入库</el-button
          >
          <el-button :disabled="saving" @click="generateCode">生成FM代码</el-button>
          <el-button
            v-if="savedPlayer"
            @click="router.push({ name: 'stars-detail-id', params: { id: savedPlayer.id } })"
            >查看球员</el-button
          >
          <el-button v-if="savedPlayer" @click="router.push('/stars/calculation')"
            >前往PA评定</el-button
          >
        </div>
      </template>
    </div>

    <div v-if="generatedCode" class="panel">
      <div class="panel-header">
        <div>
          <h3>FM代码</h3>
          <p>根据草稿生成，喜爱球队留空；城市和俱乐部优先使用手动选择后的UID。</p>
        </div>
        <el-button :disabled="generationStale" @click="copyCode">复制代码</el-button>
      </div>
      <el-alert
        v-if="generationStale"
        title="草稿已修改，请重新生成代码。"
        type="warning"
        :closable="false"
      />
      <el-input
        :model-value="generatedCode"
        aria-label="生成的FM代码"
        type="textarea"
        :rows="4"
        readonly
      />
    </div>
  </section>
</template>

<style scoped lang="scss">
.workshop-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0 24px;
}

.workshop-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  margin: 16px 0;
}

.workshop-hint {
  color: var(--text-color-secondary);
  font-size: 13px;
  line-height: 1.6;
}

.workshop-notes {
  padding: 14px 16px;
  border: 1px solid var(--color-border-default);
  border-radius: 8px;
  background: var(--color-surface-muted);
  color: var(--text-color-regular);
  font-size: 13px;

  p {
    margin: 6px 0 0;
  }
}

.workshop-page {
  h4 {
    margin: 24px 0 16px;
    color: var(--text-color-primary);
  }

  :deep(.el-form-item__content) {
    gap: 8px;
  }
  :deep(.el-date-editor.el-input),
  :deep(.el-input-number) {
    width: 100%;
  }
}

@media (max-width: 1100px) {
  .workshop-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 700px) {
  .workshop-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
