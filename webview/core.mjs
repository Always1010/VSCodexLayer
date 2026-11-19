export function normalizePath(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  let text = value;
  if (/^file:/i.test(text)) {
    try {
      const url = new URL(text);
      text = (url.hostname ? `//${url.hostname}` : '') + decodeURIComponent(url.pathname);
      text = text.replace(/^\/([a-z]:\/)/i, '$1');
    } catch { return ''; }
  }
  const windows = /^[a-z]:[\\/]/i.test(text.trim()) || text.trim().startsWith('\\\\') || text.trim().startsWith('//');
  if (windows) text = text.trim().replaceAll('\\', '/').replace(/^\/\/\?\/UNC\//i, '//').replace(/^\/\/\?\//, '');
  const prefix = text.startsWith('//') ? '//' : text.startsWith('/') ? '/' : '';
  const parts = text.slice(prefix.length).split('/').filter(Boolean);
  const normalized = [];
  for (const part of parts) {
    if (part === '.') continue;
    if (part === '..' && normalized.length > (windows && !prefix ? 1 : 0)) normalized.pop();
    else if (part !== '..') normalized.push(part);
  }
  text = prefix + normalized.join('/');
  if (/^[a-z]:$/i.test(text)) text += '/';
  return windows ? text.toLowerCase() : text;
}

export function projectName(cwd) {
  const normalized = normalizePath(cwd);
  if (!normalized) return '未分类';
  const original = String(cwd);
  const windows = /^[a-z]:[\\/]/i.test(original) || original.startsWith('\\\\') || original.startsWith('//');
  const parts = (windows ? original.replaceAll('\\', '/') : original).replace(/\/$/, '').split('/').filter(Boolean);
  return parts.at(-1) || normalized;
}

function compareThreads(a, b, newestFirst = true) {
  const knownA = Number.isFinite(a.createdAt) && a.createdAt > 0;
  const knownB = Number.isFinite(b.createdAt) && b.createdAt > 0;
  return Number(knownB) - Number(knownA)
    || (knownA && knownB ? (newestFirst ? b.createdAt - a.createdAt : a.createdAt - b.createdAt) : 0)
    || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
}

function activityTime(thread, lastMessageAt) {
  const messageAt = lastMessageAt[thread.id];
  const recencyAt = Number.isFinite(thread.recencyAt) && thread.recencyAt > 0 ? thread.recencyAt : 0;
  const createdAt = Number.isFinite(thread.createdAt) && thread.createdAt > 0 ? thread.createdAt : 0;
  return Math.max(Number.isSafeInteger(messageAt) && messageAt > 0 ? messageAt : 0, recencyAt * 1000, createdAt * 1000);
}

export function groupThreads(threads, folders = [], { mode = 'all', query = '', pinnedProjects = [], registeredProjects = [], archived = false, lastMessageAt = {} } = {}) {
  const groups = new Map();
  const pins = new Map();
  const registered = new Set();
  for (const project of registeredProjects) {
    const key = normalizePath(project?.path);
    if (!key || registered.has(key)) continue;
    registered.add(key);
    groups.set(key, { key, name: projectName(project.path), path: project.path, current: false, threads: [] });
  }
  for (const project of pinnedProjects) {
    const key = normalizePath(project?.path);
    if (!key || pins.has(key)) continue;
    pins.set(key, pins.size);
    groups.set(key, { key, name: project.name || projectName(project.path), path: project.path,
      current: false, threads: [] });
  }
  const current = new Set(folders.map((folder) => normalizePath(folder.path)).filter(Boolean));
  for (const folder of folders) {
    const key = normalizePath(folder.path);
    if (key) groups.set(key, { key, name: folder.name || projectName(folder.path), path: folder.path,
      current: true, threads: [] });
  }
  for (const thread of threads) {
    const key = normalizePath(thread.cwd);
    if (!groups.has(key)) groups.set(key, { key, name: projectName(thread.cwd), path: thread.cwd,
      current: current.has(key), threads: [] });
    const group = groups.get(key);
    group.threads.push(thread);
  }
  for (const group of groups.values()) group.current = current.has(group.key);
  const term = query.trim().toLocaleLowerCase();
  const compare = archived
    ? (a, b) => (b.updatedAt || 0) - (a.updatedAt || 0) || compareThreads(a, b, false)
    : (a, b) => activityTime(b, lastMessageAt) - activityTime(a, lastMessageAt) || compareThreads(a, b);
  return [...groups.values()]
    .filter((group) => mode !== 'current' || group.current)
    .filter((group) => !archived || group.threads.length > 0)
    .map((group) => {
      const projectMatches = !term || `${group.name} ${group.path ?? ''}`.toLocaleLowerCase().includes(term);
      const visible = projectMatches ? group.threads : group.threads.filter((thread) => thread.title.toLocaleLowerCase().includes(term));
      return { ...group, registered: registered.has(group.key), pinned: pins.has(group.key), total: group.threads.length,
        threads: [...visible].sort(compare) };
    })
    .filter((group) => !term || `${group.name} ${group.path ?? ''}`.toLocaleLowerCase().includes(term) || group.threads.length)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned)
      || (a.pinned && b.pinned ? pins.get(a.key) - pins.get(b.key) : 0)
      || Number(b.current) - Number(a.current) || Number(!a.key) - Number(!b.key)
      || a.name.localeCompare(b.name, 'zh-CN') || a.key.localeCompare(b.key));
}

export function routeThreadId(route) {
  const match = /^\/local\/([\w-]+)(?:[/?#]|$)/.exec(route ?? '');
  return match?.[1] ?? null;
}

// Use the complete project list, independent of search and the five-row preview.
export function selectArchiveThreads(threads, projectKey, belowId, lastMessageAt) {
  const project = groupThreads(threads, [], { lastMessageAt }).find((group) => group.key === projectKey)?.threads ?? [];
  if (belowId === undefined) return project;
  const index = project.findIndex((thread) => thread.id === belowId);
  return index < 0 ? [] : project.slice(index + 1);
}

export function navigationEdits(before, after) {
  const edits = [];
  for (const key of ['mode', 'width', 'collapsed', 'disabled']) {
    if (before[key] !== after[key]) edits.push({ type: 'set', key, value: after[key] });
  }
  const oldPins = new Map((before.pinnedProjects ?? []).map((project) => [normalizePath(project.path), project]));
  const newPins = new Map((after.pinnedProjects ?? []).map((project) => [normalizePath(project.path), project]));
  for (const [key, project] of oldPins) if (!newPins.has(key)) edits.push({ type: 'pin', project, enabled: false });
  for (const [key, project] of newPins) if (!oldPins.has(key)) edits.push({ type: 'pin', project, enabled: true });
  const oldGroups = new Set(before.groups), newGroups = new Set(after.groups);
  for (const key of oldGroups) if (!newGroups.has(key)) edits.push({ type: 'group', key, closed: false });
  for (const key of newGroups) if (!oldGroups.has(key)) edits.push({ type: 'group', key, closed: true });
  return edits;
}

export function overlayNavigationEdits(state, edits) {
  const next = { ...state, pinnedProjects: [...(state.pinnedProjects ?? [])], groups: [...(state.groups ?? [])], unread: [...(state.unread ?? [])] };
  for (const edit of edits) {
    if (edit.type === 'set') next[edit.key] = edit.value;
    if (edit.type === 'pin') {
      const key = normalizePath(edit.project.path);
      if (!edit.enabled) next.pinnedProjects = next.pinnedProjects.filter((project) => normalizePath(project.path) !== key);
      else if (!next.pinnedProjects.some((project) => normalizePath(project.path) === key)) next.pinnedProjects.push(edit.project);
    }
    if (edit.type === 'group') {
      const groups = new Set(next.groups);
      if (edit.closed) groups.add(edit.key); else groups.delete(edit.key);
      next.groups = [...groups];
    }
    if (edit.type === 'acknowledge' && (next.unreadTurns?.[edit.threadId] ?? null) === (edit.turnToken ?? null)) {
      next.unread = next.unread.filter((id) => id !== edit.threadId);
    }
  }
  return next;
}

export class ThreadActivity {
  constructor(unread = []) {
    this.unread = new Set(unread);
    this.statuses = new Map();
    this.completedReplies = new Map();
  }
  receive(event) {
    if (event?.type !== 'thread-activity' || typeof event.threadId !== 'string') return false;
    this.statuses.set(event.threadId, { status: event.status, activeFlags: event.activeFlags ?? [] });
    if (event.phase === 'started') {
      this.unread.delete(event.threadId); this.completedReplies.delete(event.threadId);
    }
    if (event.phase === 'completed') {
      if (event.unread === false) this.acknowledge(event.threadId);
      else {
        this.unread.add(event.threadId);
        this.completedReplies.set(event.threadId, { itemId: event.replyItemId, turnToken: event.turnToken });
      }
    }
    return true;
  }
  acknowledge(threadId) {
    this.completedReplies.delete(threadId);
    return this.unread.delete(threadId);
  }
  acknowledgeReply(threadId, completion) {
    const { status, activeFlags = [] } = this.statuses.get(threadId) ?? {};
    if (!completion || this.completedReplies.get(threadId) !== completion || status === 'systemError'
      || status === 'active' && activeFlags.some((flag) => ['waitingOnApproval', 'waitingOnUserInput'].includes(flag))) return false;
    return this.acknowledge(threadId);
  }
  indicator(thread) {
    const { status, activeFlags = [] } = this.statuses.get(thread.id) ?? thread;
    if (status === 'active' && activeFlags.includes('waitingOnApproval')) return { kind: 'attention', label: '等待审批' };
    if (status === 'active' && activeFlags.includes('waitingOnUserInput')) return { kind: 'attention', label: '等待你的输入' };
    if (status === 'systemError') return { kind: 'attention', label: '运行出错，需要查看' };
    if (this.unread.has(thread.id)) return { kind: 'attention', label: '本轮已结束，点击查看' };
    if (status === 'active' || status === 'running') return { kind: 'running', label: '正在运行' };
    return null;
  }
}

export async function loadAllThreads(fetchPage, { signal, onPage = () => {} } = {}) {
  const threads = new Map();
  const cursors = new Set();
  let cursor = null;
  do {
    signal?.throwIfAborted();
    const page = await fetchPage(cursor);
    signal?.throwIfAborted();
    if (!Array.isArray(page?.data)) throw new Error('官方聊天列表格式发生变化。');
    for (const thread of page.data) {
      if (typeof thread?.id !== 'string') continue;
      const previous = threads.get(thread.id);
      const latest = !previous || (thread.updatedAt || 0) >= (previous.updatedAt || 0) ? thread : previous;
      const recencyAt = Math.max(thread.recencyAt ?? 0, previous?.recencyAt ?? 0);
      threads.set(thread.id, recencyAt > (latest.recencyAt ?? 0) ? { ...latest, recencyAt } : latest);
    }
    cursor = page.nextCursor ?? null;
    if (cursor !== null && (typeof cursor !== 'string' || !cursor || cursors.has(cursor))) {
      throw new Error('分页游标异常，已停止读取，避免重复请求。');
    }
    if (cursor !== null) cursors.add(cursor);
    onPage([...threads.values()]);
  } while (cursor !== null);
  return [...threads.values()];
}
