import type { Estimate } from '../classes/Estimate';

interface JobCardProps {
  est: Estimate;
  onOpen: () => void;
}

export const JobCard = ({ est, onOpen }: JobCardProps) => {
  const severity = est.aging >= 10 ? 'danger' : (est.aging >= 5 ? 'warning' : 'normal');
  const isProduction = est.phase?.kanbanGroup === 'group-pm';

  const cardClasses = `job-card ${est.isManual ? 'manual' : ''} ${severity} ${est.isBlocked ? 'blocked' : ''}`

  return (
    <div
      class={cardClasses}
      onClick={onOpen}
    >
      <div class="aging-tag">{est.aging}d</div>
      <div style={{ fontWeight: 'bold', fontSize: '12px' }}>
        <a
          href={est.url}
          target="_blank"
          rel="noreferrer"
          onClick={(e) => e.stopPropagation()}
        >
          {est.jobNumber}
        </a>
      </div>
      <div style={{ fontSize: '11px', color: '#666' }}>
        {est.customer} - {est.description}
      </div>

      {isProduction && (
        <div class="job-progress-container" style={{ marginTop: '8px', marginBottom: '4px' }}>
          <div style={{ background: '#e0e0e0', borderRadius: '4px', height: '6px', width: '100%', overflow: 'hidden' }}>
            <div
              style={{
                background: '#27ae60',
                height: '100%',
                width: `${Math.min(100, Math.max(0, est.jobCompleted * 100))}%`,
              }}
            />
          </div>
        </div>
      )}

      <div class="badges">
        {est.isBlocked && (
          <span class="badge badge-blocked" title={est.blockers.join('\n')}>
            BLOCKED{est.blockers.length > 1 ? ` (${est.blockers.length})` : ''}
          </span>
        )}
        {est.xactId && (
          <span class="badge badge-manual">
            <a
              href={`https://www.xactanalysis.com/apps/cxa/detail.jsp?mfn=${est.xactId}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              XACT
            </a>
          </span>
        )}
        {est.type === "CMS" && <span class="badge badge-auth">MAIN</span>}
        {est.type === "SUPP" && <span class="badge badge-auth">SUPP</span>}
        {est.type === "CO" && <span class="badge badge-auth">CO</span>}
      </div>
    </div>
  );
};