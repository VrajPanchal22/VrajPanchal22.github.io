import { siGithub } from "simple-icons";

export function BrandIcon({ path, className = "size-5" }: { path: string; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}><path d={path} /></svg>;
}

export const GitHubIcon = ({ className }: { className?: string }) => <BrandIcon path={siGithub.path} className={className} />;
