import type { ExecutionLog } from './js-formatter-logic';

export interface SandboxResult {
  logs: ExecutionLog[];
  duration: number;
  returnValue?: unknown;
  error?: string;
}

const SANDBOX_TIMEOUT_MS = 5000;

function stripBasicTypeScriptTypes(code: string): string {
  return code
    .replace(
      /:\s*(?:string|number|boolean|any|void|unknown|never|Record<[^>]+>|Array<[^>]+>|\[[^\]]+\])(?=[,)=;])/g,
      ''
    )
    .replace(/\bas\s+[a-zA-Z0-9_<>\[\]]+/g, '');
}

/**
 * Executes user-supplied JavaScript inside an opaque-origin <iframe sandbox="allow-scripts">
 * with postMessage bridge and hard timeout, preventing same-origin DOM/storage access.
 */
export function runJsInSandbox(code: string, isFr: boolean): Promise<SandboxResult> {
  if (!code.trim()) {
    return Promise.resolve({ logs: [], duration: 0 });
  }

  return new Promise<SandboxResult>((resolve) => {
    const startTime = performance.now();
    const runId = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const iframe = document.createElement('iframe');
    iframe.setAttribute('sandbox', 'allow-scripts');
    iframe.style.display = 'none';

    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const cleanup = () => {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
      window.removeEventListener('message', onMessage);
      try {
        iframe.remove();
      } catch {
        // Safely ignore if already detached
      }
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source !== iframe.contentWindow) return;
      const payload = event.data;
      if (!payload || payload.runId !== runId || payload.type !== 'SANDBOX_DONE') return;
      if (settled) return;
      settled = true;
      cleanup();
      resolve({
        logs: Array.isArray(payload.logs) ? payload.logs : [],
        duration: typeof payload.duration === 'number'
          ? payload.duration
          : Math.round((performance.now() - startTime) * 10) / 10,
        error: typeof payload.error === 'string' ? payload.error : undefined,
      });
    };

    window.addEventListener('message', onMessage);

    timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      const timeoutMsg = isFr
        ? 'TimeoutError: Exécution interrompue après 5 secondes'
        : 'TimeoutError: Execution timed out after 5 seconds';
      resolve({
        logs: [{ type: 'error', text: timeoutMsg, time: new Date().toLocaleTimeString() }],
        duration: SANDBOX_TIMEOUT_MS,
        error: timeoutMsg,
      });
    }, SANDBOX_TIMEOUT_MS);

    const safeUserCode = stripBasicTypeScriptTypes(code).replace(/<\/\s*script/gi, '<\\/script');

    iframe.srcdoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><script>
(function(){
  var runId = ${JSON.stringify(runId)};
  var logs = [];
  var firstError = null;
  var start = performance.now();
  function nowStr(){ return new Date().toLocaleTimeString(); }
  function fmt(a){
    if (typeof a === 'object' && a !== null) {
      try { return JSON.stringify(a, null, 2); } catch (e) { return String(a); }
    }
    return String(a);
  }
  ['log','info','warn','error'].forEach(function(level){
    console[level] = function(){
      var args = Array.prototype.slice.call(arguments);
      logs.push({ type: level, text: args.map(fmt).join(' '), time: nowStr() });
    };
  });
  window.addEventListener('error', function(ev){
    var msg = ev.error && ev.error.name ? (ev.error.name + ': ' + ev.error.message) : (ev.message || 'Execution error');
    if (!firstError) firstError = msg;
    logs.push({ type: 'error', text: msg, time: nowStr() });
  });
  window.__etFinishSandbox = function(){
    var duration = Math.round((performance.now() - start) * 10) / 10;
    window.parent.postMessage({ type: 'SANDBOX_DONE', runId: runId, logs: logs, duration: duration, error: firstError }, '*');
  };
})();
<\/script></head><body><script>
${safeUserCode}
<\/script><script>
window.__etFinishSandbox && window.__etFinishSandbox();
<\/script></body></html>`;

    document.body.appendChild(iframe);
  });
}
