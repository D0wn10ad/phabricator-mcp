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

    assert.match(workflow, /^name: Create GitHub Release$/m);
    assert.match(workflow, /^on:\n  push:\n    branches:\n      - main$/m);
    assert.match(workflow, /^concurrency:\n  group: release-\$\{\{ github\.ref \}\}\n  cancel-in-progress: true$/m);
    assert.match(workflow, /^\s+timeout-minutes: 15$/m);
    assert.match(workflow, /^\s+permissions:\n\s+contents: write$/m);
    assert.match(workflow, /^\s+cache: npm$/m);
    assert.match(workflow, /^\s+- run: npm ci$/m);
    assert.match(workflow, /^\s+- run: npm run build$/m);
    assert.match(workflow, /^\s+- run: npm run typecheck$/m);
    assert.match(workflow, /const pkg = require\('\.\/package\.json'\);/);
    assert.match(workflow, /const tag = `v\$\{version\}`;/);
    assert.match(workflow, /repos\.getReleaseByTag/);
    assert.match(workflow, /core\.setOutput\('exists', 'true'\)/);
    assert.match(workflow, /core\.setOutput\('exists', 'false'\)/);
    assert.match(workflow, /if: steps\.release_check\.outputs\.exists != 'true'/);
    assert.match(workflow, /generate_release_notes: true/);
    assert.match(workflow, /tag_name: tag/);
    assert.match(workflow, /name: tag/);
    assert.match(workflow, /draft: false/);
    assert.match(workflow, /prerelease: false/);
  });
});
