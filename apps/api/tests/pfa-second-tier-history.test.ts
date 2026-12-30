import assert from 'node:assert/strict';
import test from 'node:test';
import {
  awardHistoryCompetitionCodes,
  resolveAwardCompetition
} from '../src/awards/award-competition-history.js';

test('second-tier PFA award uses its actual historical competition', () => {
  const current = { id: 'championship' };
  const historic = { id: 'second-division' };
  assert.deepEqual(awardHistoryCompetitionCodes('PFA_ENGLISH_SECOND_TIER_TEAM_OF_THE_YEAR'), [
    'ENGLAND_SECOND_DIVISION',
    'ENGLAND_CHAMPIONSHIP'
  ]);
  assert.equal(
    resolveAwardCompetition(
      { code: 'PFA_ENGLISH_SECOND_TIER_TEAM_OF_THE_YEAR', competition: current },
      { competition: historic }
    ),
    historic
  );
  assert.equal(
    resolveAwardCompetition(
      { code: 'PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR', competition: current },
      { competition: historic }
    ),
    historic
  );
  assert.equal(
    resolveAwardCompetition({ code: 'OTHER', competition: current }, { competition: historic }),
    current
  );
});
