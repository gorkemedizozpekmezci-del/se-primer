import React, { useState } from 'react';

interface TerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TerminalModal: React.FC<TerminalModalProps> = ({ isOpen, onClose }) => {
  const [cmd, setCmd] = useState('');
  const [logs, setLogs] = useState<string[]>([
    '[INIT] Connecting to Gateway Cluster (k8s-prod-eu-west)...',
    '[AUTH] ServiceAccount: cluster-operator-duty session authorized.',
    '[TELEMETRY] HikariPool-1 metrics polling enabled.',
    'Type "help" for available incident diagnostics commands.',
  ]);

  if (!isOpen) return null;

  const handleCommand = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cmd.trim();
    if (!trimmed) return;

    let response = '';
    const lower = trimmed.toLowerCase();

    if (lower === 'help') {
      response = 'Available: status, logs, pods, kvkk, rollback, clear';
    } else if (lower === 'status') {
      response = '[STATUS] Gateway cluster online. Ingress active. Health: 99.98%';
    } else if (lower === 'logs') {
      response = '[LOGS] tail -n 2: 200 OK GET /api/v2/appointments (latency: 42ms)';
    } else if (lower === 'pods') {
      response = 'NAME                     READY   STATUS    RESTARTS   AGE\nappointment-service-v2   3/3     Running   0          18m';
    } else if (lower === 'kvkk') {
      response = '[SECURITY] PII scrubber filter active. 0 unmasked logs in current buffer.';
    } else if (lower === 'rollback') {
      response = '[DEPLOY] Last rollout: rollback target v2.4.0 verified.';
    } else if (lower === 'clear') {
      setLogs([]);
      setCmd('');
      return;
    } else {
      response = `Command not recognized: "${trimmed}". Type "help" for assistance.`;
    }

    setLogs((prev) => [...prev, `$ ${trimmed}`, response]);
    setCmd('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="w-full max-w-xl bg-[#080e21] cyan-ghost-border rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Terminal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-[#131a33] border-b border-[#48cae4]/20">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#ffb4ab]"></span>
            <span className="w-3 h-3 rounded-full bg-[#f9bc47]"></span>
            <span className="w-3 h-3 rounded-full bg-[#58d6f1]"></span>
            <span className="font-mono text-xs text-[#58d6f1] ml-2">duty-terminal@gateway-k8s:~</span>
          </div>
          <button
            onClick={onClose}
            className="text-[#dec1af] hover:text-white p-1 rounded transition-colors text-sm font-mono"
            type="button"
          >
            ✕
          </button>
        </div>

        {/* Terminal Body */}
        <div className="p-4 overflow-y-auto font-mono text-xs text-[#dec1af] flex-1 space-y-1.5 min-h-[220px]">
          {logs.map((line, idx) => (
            <div
              key={idx}
              className={`leading-relaxed whitespace-pre-wrap ${
                line.startsWith('$')
                  ? 'text-[#f9bc47]'
                  : line.includes('[ERR]') || line.includes('[CRIT]')
                  ? 'text-[#ffb4ab]'
                  : line.includes('[SECURITY]') || line.includes('[STATUS]')
                  ? 'text-[#58d6f1]'
                  : 'text-[#dbe1ff]'
              }`}
            >
              {line}
            </div>
          ))}
        </div>

        {/* Terminal Input */}
        <form onSubmit={handleCommand} className="flex items-center gap-2 p-3 bg-[#050d25] border-t border-[#48cae4]/20">
          <span className="text-[#f9bc47] font-mono text-xs">$</span>
          <input
            type="text"
            value={cmd}
            onChange={(e) => setCmd(e.target.value)}
            placeholder="Type 'help' or command..."
            className="flex-1 bg-transparent border-none text-[#dbe1ff] focus:outline-none font-mono text-xs"
            autoFocus
          />
          <button type="submit" className="text-xs font-mono text-[#58d6f1] hover:underline">
            Çalıştır
          </button>
        </form>
      </div>
    </div>
  );
};
