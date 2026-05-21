import { Alert, Button, Space } from 'antd';
import { useEffect, useRef, useState } from 'react';
import type { MonitorEvent } from '../types';

type RrwebEvent = {
  type: number;
  timestamp: number;
  data: unknown;
};

type ReplayPlayerProps = {
  replayEvents: MonitorEvent[];
};

function mergeReplayChunks(replayEvents: MonitorEvent[]): RrwebEvent[] {
  const merged: RrwebEvent[] = [];
  for (const chunk of replayEvents) {
    const events = chunk.extra?.events;
    if (Array.isArray(events)) {
      merged.push(...(events as RrwebEvent[]));
    }
  }
  return merged.sort((a, b) => a.timestamp - b.timestamp);
}

export function ReplayPlayer({ replayEvents }: ReplayPlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const replayerRef = useRef<{ destroy: () => void; play: () => void; pause: () => void } | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const rrwebEvents = mergeReplayChunks(replayEvents);

  useEffect(() => {
    replayerRef.current?.destroy();
    replayerRef.current = null;
    setReady(false);
    setError(null);

    if (!containerRef.current || rrwebEvents.length === 0) return;

    let cancelled = false;

    (async () => {
      try {
        const rrweb = await import('rrweb');
        const Replayer = (rrweb as { Replayer?: new (events: RrwebEvent[], options: object) => { destroy: () => void; play: () => void; pause: () => void } }).Replayer;
        if (!Replayer) {
          throw new Error('rrweb Replayer 不可用');
        }
        if (cancelled || !containerRef.current) return;

        containerRef.current.innerHTML = '';
        const replayer = new Replayer(rrwebEvents, {
          root: containerRef.current,
          speed: 1,
          showWarning: false,
        });
        replayerRef.current = replayer;
        if (!cancelled) setReady(true);
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : '回放加载失败');
        }
      }
    })();

    return () => {
      cancelled = true;
      replayerRef.current?.destroy();
      replayerRef.current = null;
    };
  }, [replayEvents]);

  if (rrwebEvents.length === 0) {
    return (
      <Alert
        type="info"
        showIcon
        message="暂无会话回放"
        description="请在被监控应用中开启 SDK replay 配置，错误发生前后才会录制可回放片段。"
      />
    );
  }

  return (
    <div className="rr-block">
      {error && <Alert type="error" message={error} showIcon style={{ marginBottom: 12 }} />}
      <Space style={{ marginBottom: 12 }}>
        <Button
          type="primary"
          disabled={!ready}
          onClick={() => replayerRef.current?.play()}
        >
          播放
        </Button>
        <Button disabled={!ready} onClick={() => replayerRef.current?.pause()}>
          暂停
        </Button>
        <span style={{ color: '#666', fontSize: 12 }}>
          共 {rrwebEvents.length} 个录制帧 · {replayEvents.length} 个分片
        </span>
      </Space>
      <div
        ref={containerRef}
        className="rr-block"
        style={{
          border: '1px solid #f0f0f0',
          borderRadius: 8,
          background: '#fafafa',
          minHeight: 320,
          overflow: 'hidden',
        }}
      />
    </div>
  );
}
