import { MAX_ATTEMPTS } from '../utils/constants';

export function AttemptDots({ attempt, tone = 'neutral' }: { attempt: number; tone?: 'neutral' | 'bad' }) {
  return (
    <ol className={`dots ${tone}`} aria-hidden="true">
      {Array.from({ length: MAX_ATTEMPTS }, (_, i) => (
        <li key={i} className={i < attempt ? 'on' : ''} />
      ))}
    </ol>
  );
}
