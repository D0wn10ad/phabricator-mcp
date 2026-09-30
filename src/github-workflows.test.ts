import { describe, it } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

describe('release workflow', () => {
  it('creates releases from main only after validation and only for new package versions', () => {
    const workflowPath = path.join(repoRoot, '.github', 'workflows', 'release.yml');
    const workflow = readFileSync(workflowPath, 'utf8');

    const npmCiIndex = workflow.indexOf('- run: npm ci');
    const typecheckIndex = workflow.indexOf('- run: npm run typecheck');
    const buildIndex = workflow.indexOf('- run: npm run build');
    const packIndex = workflow.indexOf('npm pack --json > pack-output.json');
    const releaseIdIndex = workflow.indexOf("core.setOutput('release_id'");
    const listAssetsIndex = workflow.indexOf('listReleaseAssets');
    const uploadAssetIndex = workflow.indexOf('uploadReleaseAsset');

    assert.match(workflow, /^name: Create GitHub Release$/m);
    assert.match(workflow, /^on:\n  push:\n    branches:\n      - main$/m);
    assert.match(workflow, /^concurrency:\n  group: release-\$\{\{ github\.ref \}\}\n  cancel-in-progress: true$/m);
    assert.match(workflow, /^\s+timeout-minutes: 15$/m);
    assert.match(workflow, /^\s+permissions:\n\s+contents: write$/m);
    assert.match(workflow, /^\s+cache: npm$/m);
    assert.match(workflow, /^\s+- run: npm ci$/m);
    assert.match(workflow, /^\s+- run: npm run typecheck$/m);
    assert.match(workflow, /^\s+- run: npm run build$/m);
    assert.match(workflow, /npm pack --json > pack-output\.json/);
    assert.match(workflow, /const pkg = require\('\.\/package\.json'\);/);
    assert.match(workflow, /const tag = `v\$\{version\}`;/);
    assert.match(workflow, /JSON\.parse\(fs\.readFileSync\('pack-output\.json', 'utf8'\)\)/);
    assert.match(workflow, /core\.setOutput\('asset_name', assetName\)/);
    assert.match(workflow, /core\.setOutput\('asset_path', assetPath\)/);
    assert.match(workflow, /repos\.getReleaseByTag/);
    assert.match(workflow, /error\.status === 404/);
    assert.match(workflow, /core\.setOutput\('release_id', String\(existingRelease\.data\.id\)\)/);
    assert.match(workflow, /core\.setOutput\('release_id', String\(createdRelease\.data\.id\)\)/);
    assert.match(workflow, /generate_release_notes: true/);
    assert.match(workflow, /tag_name: tag/);
    assert.match(workflow, /name: tag/);
    assert.match(workflow, /draft: false/);
    assert.match(workflow, /prerelease: false/);
    assert.match(workflow, /github\.paginate\(github\.rest\.repos\.listReleaseAssets/);
    assert.match(workflow, /assets\.some\(\(asset\) => asset\.name === assetName\)/);
    assert.match(workflow, /Asset \$\{assetName\} already exists on release \$\{releaseId\}/);
    assert.match(workflow, /steps\.release\.outputs\.release_id/);
    assert.match(workflow, /steps\.pack_meta\.outputs\.asset_name/);
    assert.match(workflow, /steps\.pack_meta\.outputs\.asset_path/);
    assert.match(workflow, /repos\.uploadReleaseAsset/);
    assert.match(workflow, /application\/gzip/);

    assert.equal(/Release already exists/.test(workflow), false);
    assert.equal(npmCiIndex >= 0, true);
    assert.equal(typecheckIndex >= 0, true);
    assert.equal(buildIndex >= 0, true);
    assert.equal(packIndex >= 0, true);
    assert.equal(releaseIdIndex >= 0, true);
    assert.equal(listAssetsIndex >= 0, true);
    assert.equal(uploadAssetIndex >= 0, true);
    assert.ok(npmCiIndex < typecheckIndex);
    assert.ok(typecheckIndex < buildIndex);
    assert.ok(buildIndex < packIndex);
    assert.ok(releaseIdIndex < listAssetsIndex);
    assert.ok(listAssetsIndex < uploadAssetIndex);
  });
});
