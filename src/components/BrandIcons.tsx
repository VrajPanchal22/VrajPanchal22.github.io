import { siGithub } from "simple-icons";

export function BrandIcon({ path, className = "size-5" }: { path: string; className?: string }) {
  return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}><path d={path} /></svg>;
}

export const GitHubIcon = ({ className }: { className?: string }) => <BrandIcon path={siGithub.path} className={className} />;

export function LinkedInIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path fillRule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1.500 7.500V19h2.900V9.500H5.500ZM6.950 5a1.700 1.700 0 1 0 0 3.400 1.700 1.700 0 0 0 0-3.400ZM10.200 9.500V19h2.900v-5c0-1.400.6-2.200 1.700-2.200s1.600.8 1.600 2.200v5h2.900v-5.600c0-2.700-1.400-4.100-3.400-4.100-1.300 0-2.200.6-2.800 1.500V9.500h-2.900Z" />
    </svg>
  );
}
