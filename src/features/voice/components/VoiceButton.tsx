import { Microphone } from 'reicon-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { useVoiceAgent } from '@/features/voice/hooks/useVoiceAgent';
import type { VoiceAgentState } from '@/features/voice/voiceAgent';

// not mounted on any screen yet
const STATE_LABELS: Record<VoiceAgentState, string> = {
  idle: 'Start voice assistant',
  connecting: 'Connecting voice assistant',
  listening: 'Voice assistant is listening',
  thinking: 'Voice assistant is thinking',
  speaking: 'Voice assistant is speaking',
};

export default function VoiceButton() {
  const { isAuthenticated } = useAuth();
  const { agentState, toggleSession, error } = useVoiceAgent();

  if (!isAuthenticated) return null;

  return (
    <div className="fixed right-gutter bottom-gutter z-toast flex items-center gap-stack-xs">
      {/* the state in words, since the icon alone does not change */}
      <p role="status" className="type-caption text-fg-muted">
        {error ?? (agentState === 'idle' ? '' : STATE_LABELS[agentState])}
      </p>
      <Button type="button" size="icon" variant={agentState === 'idle' ? 'secondary' : 'default'} aria-label={STATE_LABELS[agentState]} onClick={toggleSession}>
        <Microphone weight={agentState === 'idle' ? 'Outline' : 'Filled'} />
      </Button>
    </div>
  );
}
