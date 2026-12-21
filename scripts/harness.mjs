import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const featuresDir = join(root, '.specs', 'features');
const maxLines = 55;

const features = existsSync(featuresDir)
  ? readdirSync(featuresDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()
  : [];

function parseTasks(feature) {
  const file = join(featuresDir, feature, 'tasks.md');
  if (!existsSync(file)) return [];
  const tasks = [];
  let current = null;
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const heading = line.match(/^###\s+(T\d+):\s*(.+?)\s*$/);
    if (heading) {
      current = {
        id: heading[1],
        title: heading[2].replace(/\s*\[P\]\s*$/, ''),
        feature,
        status: 'pending',
        dependsOn: [],
        requirements: [],
        where: '',
        tests: '',
        gate: '',
        commit: '',
        doneWhen: [],
      };
      tasks.push(current);
      continue;
    }
    if (/^##\s/.test(line)) current = null;
    if (!current) continue;
    let match;
    if ((match = line.match(/^\*\*Status:\*\*\s*(\S+)/))) current.status = match[1].toLowerCase();
    else if ((match = line.match(/^\*\*Depends on:\*\*\s*(.+)$/))) {
      current.dependsOn = [...match[1].matchAll(/\bT\d+\b/g)].map((m) => m[0]);
    } else if ((match = line.match(/^\*\*Requirement:\*\*\s*(.+)$/)))
      current.requirements = [...match[1].matchAll(/\b[A-Z]{2,5}-\d+\b/g)].map((m) => m[0]);
    else if ((match = line.match(/^\*\*Where:\*\*\s*(.+)$/))) current.where = match[1];
    else if ((match = line.match(/^\*\*Tests:\*\*\s*([^·]+)(?:·\s*\*\*Gate:\*\*\s*(.+))?$/))) {
      current.tests = match[1].trim();
      current.gate = (match[2] ?? '').trim();
    } else if ((match = line.match(/^\*\*Commit:\*\*\s*(.+)$/))) current.commit = match[1];
    else if ((match = line.match(/^- \[[ x]\]\s+(.+)$/))) current.doneWhen.push(match[1]);
  }
  return tasks;
}

function parseRequirements(feature) {
  const file = join(featuresDir, feature, 'spec.md');
  if (!existsSync(file)) return [];
  const rows = [];
  for (const line of readFileSync(file, 'utf8').split('\n')) {
    const match = line.match(/^\|\s*([A-Z]{2,5}-\d+)\s*\|.*\|\s*([A-Za-z]+)\s*\|\s*$/);
    if (match) rows.push({ id: match[1], status: match[2].toLowerCase(), feature });
  }
  return rows;
}

const tasks = features.flatMap(parseTasks);
const requirements = features.flatMap(parseRequirements);
const byId = new Map(tasks.map((task) => [task.id, task]));

function next() {
  const ready = tasks.find(
    (task) =>
      task.status === 'pending' && task.dependsOn.every((id) => byId.get(id)?.status === 'done'),
  );
  const open = tasks.filter((task) => task.status !== 'done');
  if (!ready) {
    const blocked = open.filter((task) => task.status === 'blocked').map((task) => task.id);
    console.log(
      open.length === 0
        ? 'Todas as tarefas estão concluídas.'
        : `Nenhuma tarefa liberada. Abertas: ${open.map((t) => `${t.id} (${t.status})`).join(', ')}.` +
            (blocked.length ? ` Bloqueadas: ${blocked.join(', ')}.` : ''),
    );
    return;
  }
  const lines = [
    `${ready.id}: ${ready.title}  [${ready.feature}]`,
    `Requisitos: ${ready.requirements.join(', ') || 'nenhum'}`,
    `Depende de: ${ready.dependsOn.join(', ') || 'nada'}`,
    `Onde: ${ready.where}`,
    `Testes: ${ready.tests} · Portão: ${ready.gate}`,
    `Commit: ${ready.commit}`,
    `Rodapé: Refs: ${ready.feature} ${ready.id}`,
    'Pronto quando:',
    ...ready.doneWhen.map((item) => `  - ${item}`),
    `Detalhe: .specs/features/${ready.feature}/tasks.md (seção ${ready.id}) e os requisitos no spec.md`,
  ];
  console.log(lines.slice(0, maxLines).join('\n'));
}

function hasCycle() {
  const state = new Map();
  const visit = (id) => {
    if (state.get(id) === 'done') return false;
    if (state.get(id) === 'visiting') return true;
    state.set(id, 'visiting');
    const found = (byId.get(id)?.dependsOn ?? []).some((dep) => byId.has(dep) && visit(dep));
    state.set(id, 'done');
    return found;
  };
  return tasks.some((task) => visit(task.id));
}

function check() {
  const errors = [];
  const known = new Set(requirements.map((req) => req.id));
  const covered = new Set(tasks.flatMap((task) => task.requirements));
  for (const req of requirements) {
    if (req.status !== 'deferred' && !covered.has(req.id))
      errors.push(`Requisito ${req.id} (${req.feature}) sem tarefa.`);
  }
  const seen = new Set();
  for (const task of tasks) {
    if (seen.has(task.id)) errors.push(`${task.id} aparece mais de uma vez.`);
    seen.add(task.id);
    if (task.requirements.length === 0) errors.push(`${task.id} sem requisito.`);
    for (const req of task.requirements)
      if (!known.has(req)) errors.push(`${task.id} cita o requisito inexistente ${req}.`);
    for (const dep of task.dependsOn)
      if (!byId.has(dep)) errors.push(`${task.id} depende da tarefa inexistente ${dep}.`);
    if (!['pending', 'in-progress', 'done', 'blocked'].includes(task.status))
      errors.push(`${task.id} com status inválido: ${task.status}.`);
  }
  if (hasCycle()) errors.push('Há ciclo nas dependências entre tarefas.');
  if (errors.length > 0) {
    console.error(errors.map((error) => `✗ ${error}`).join('\n'));
    process.exit(1);
  }
  const done = tasks.filter((task) => task.status === 'done').length;
  console.log(
    `harness: ${features.length} features, ${requirements.length} requisitos, ${tasks.length} tarefas (${done} concluídas), sem erros.`,
  );
}

const command = process.argv[2];
if (command === 'next') next();
else if (command === 'check') check();
else {
  console.error('Uso: node scripts/harness.mjs <next|check>');
  process.exit(2);
}
