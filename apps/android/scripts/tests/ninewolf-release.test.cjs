const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const yaml = require('yaml');

const releaseWorkflow = yaml.parse(
  fs.readFileSync(path.join(__dirname, '../../.github/workflows/ninewolf-release.yml'), 'utf8'),
);

test('release workflow publishes stable selector-compatible APKs to its own repository', () => {
  const releaseJob = releaseWorkflow.jobs.release;
  assert.deepEqual(releaseWorkflow.on.push.tags, ['v*']);
  assert.equal(releaseJob.env.NINEWOLF_UPDATE_REPOSITORY, '${{ github.repository }}');
  assert.equal(releaseJob.permissions.contents, 'write');
  const apkSteps = releaseJob.steps.filter(step =>
    step.name === 'Build and name mobile APK' || step.name === 'Build and name TV APK',
  );
  assert.equal(apkSteps.length, 2);
  assert.ok(apkSteps[0].run.includes('release-apks/9wolf-mobile.apk'));
  assert.ok(apkSteps[1].run.includes('release-apks/9wolf-tv.apk'));
  const publish = releaseJob.steps.find(step => step.name === 'Publish 9Wolf release');
  assert.equal(publish.uses, 'softprops/action-gh-release@v2');
  assert.equal(publish.with.draft, false);
  assert.equal(publish.with.prerelease, false);
  assert.equal(publish.with.make_latest, true);
  assert.ok(publish.with.files.includes('release-apks/9wolf-mobile.apk'));
  assert.ok(publish.with.files.includes('release-apks/9wolf-tv.apk'));
});

test('build-time update configuration points at the configured 9Wolf repository', () => {
  const previous = process.env.NINEWOLF_UPDATE_REPOSITORY;
  process.env.NINEWOLF_UPDATE_REPOSITORY = 'ninewolfs-team/9wolf';
  try {
    delete require.cache[require.resolve('../../app.config')];
    const appConfig = require('../../app.config');
    const config = appConfig();
    assert.equal(config.expo.extra.ninewolfUpdateRepository, 'ninewolfs-team/9wolf');
  } finally {
    if (previous === undefined) delete process.env.NINEWOLF_UPDATE_REPOSITORY;
    else process.env.NINEWOLF_UPDATE_REPOSITORY = previous;
    delete require.cache[require.resolve('../../app.config')];
  }
});

test('build-time update configuration refuses the upstream Vega repository', () => {
  const previous = process.env.NINEWOLF_UPDATE_REPOSITORY;
  process.env.NINEWOLF_UPDATE_REPOSITORY = 'vega-org/vega-app';
  try {
    delete require.cache[require.resolve('../../app.config')];
    assert.throws(
      () => require('../../app.config'),
      /NINEWOLF_UPDATE_REPOSITORY must be a 9Wolf GitHub repository/,
    );
  } finally {
    if (previous === undefined) delete process.env.NINEWOLF_UPDATE_REPOSITORY;
    else process.env.NINEWOLF_UPDATE_REPOSITORY = previous;
    delete require.cache[require.resolve('../../app.config')];
  }
});
