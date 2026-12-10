import { redirect } from 'next/navigation';

// The AI chat moved to /ask; keep old links working.
export default function AstroAIPage() {
  redirect('/ask');
}
