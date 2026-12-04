// node --test skills/issue-start/tests/commit-message.test.mjs — 증거 커밋 메시지가 git-commit 스킬 형식을 따르는지 확인한다.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { evidenceCommitMessage, commitWithMessage, git } from '../scripts/issue-common.mjs';

const SUBJECT = /^(FEAT|UX|FIX|PERF|CONTENT|DOCS|REFACTOR|TEST|CHORE|REVERT)\([a-z0-9-]+\): .+ - \d{4}-\d{2}-\d{2}$/;

test('증거 커밋이 형식(제목·날짜·Why·Refs·Author)을 지킨다', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'evidence-msg-'));
  git(['init', '-q', '-b', 'main'], { cwd: root });
  git(['config', 'user.name', 'tester'], { cwd: root });
  mkdirSync(path.join(root, '.issue/7/evidence'), { recursive: true });
  writeFileSync(path.join(root, '.issue/7/evidence/comment.md'), 'x\n');
  git(['add', '-f', '.issue'], { cwd: root });

  const c = commitWithMessage(evidenceCommitMessage({ root, key: '7', issue: '7', cwd: root }), root);
  assert.equal(c.code, 0, c.err);
  const msg = git(['log', '-1', '--format=%B'], { cwd: root }).out;
  assert.match(msg.split('\n')[0], SUBJECT);
  assert.match(msg, /^Why: /m);
  assert.match(msg, /^Refs: #7$/m);
  assert.match(msg, /^Author: tester$/m);
});

test('미러 커밋은 기본 브랜치 반영 제목을 쓴다', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'evidence-msg-'));
  git(['init', '-q', '-b', 'main'], { cwd: root });
  const m = evidenceCommitMessage({ root, key: '7', issue: '7', base: 'main', cwd: root });
  assert.match(m.split('\n')[0], /^DOCS\(evidence\): 이슈 #7 작업 증거를 main 에 반영 - \d{4}-\d{2}-\d{2}$/);
});
