import { useState } from 'preact/hooks';
import { Estimate } from '../classes/Estimate';
import { CustomTrigger } from '../classes/Trigger';
import { getActiveTriggersForEstimate } from '../modules/triggerEvaluator';
import { KanbanPhases } from '../modules/enums';
import { JobCard } from './JobCard';

interface TriggerNotificationProps {
  estimates: Estimate[];
  triggers: CustomTrigger[];
  activeEstimator: string;
  selectedDivs?: string[];
  onOpenJob: (est: Estimate) => void;
  onOpenEditor: () => void;
}

export const TriggerNotificationBell = ({
  estimates,
  triggers,
  activeEstimator,
  selectedDivs,
  onOpenJob,
  onOpenEditor,
}: TriggerNotificationProps) => {
  const [isOpen, setIsOpen] = useState(false);

  // 1. Apply the exact same filtering logic as KanbanBoard
  const activeDivisions = selectedDivs || Array.from(
    (document.getElementById('division-filter') as HTMLSelectElement)?.selectedOptions || []
  ).map(opt => opt.value);

  const filteredEstimates = estimates.filter(e => {
    const estimatorMatch = (
      activeEstimator === 'All'
        ? true
        : e.estimator === activeEstimator ||
          e.supervisor === activeEstimator ||
          e.phase === KanbanPhases.AssignEstimator
    );
    const divisionMatch = activeDivisions.length === 0 || activeDivisions.includes(e.division || '');
    return estimatorMatch && divisionMatch;
  });

  // 2. Evaluate active triggers only for estimates in the current view
  const triggeredEstimates = filteredEstimates.map(est => ({
    est,
    activeTriggers: getActiveTriggersForEstimate(est, triggers)
  })).filter(item => item.activeTriggers.length > 0);

  const totalActiveCount = triggeredEstimates.length;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', position: 'relative' }}>
      {/* Settings / Gear Button */}
      <button 
        class="add-btn" 
        onClick={onOpenEditor}
        style={{ 
          background: '#64748b', 
          fontSize: '11px', 
          padding: '6px 10px', 
          display: 'inline-flex', 
          alignItems: 'center', 
          gap: '5px',
          fontWeight: 600
        }}
        title="Configure Custom Triggers"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
        Triggers
      </button>

      {/* Notification Bell Icon */}
      <div 
        onClick={() => setIsOpen(true)}
        style={{ 
          position: 'relative', 
          cursor: 'pointer', 
          padding: '6px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          background: '#ffffff',
          border: '1px solid #cbd5e1',
          borderRadius: '4px',
          height: '28px',
          width: '28px'
        }}
        class={`notification-bell ${totalActiveCount > 0 ? 'has-items-flash' : ''}`}
        title="Trigger Notifications for Current View"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#475569" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        {totalActiveCount > 0 && (
          <span style={{
            position: 'absolute',
            top: '-4px',
            right: '-4px',
            background: '#ef4444',
            color: 'white',
            borderRadius: '50%',
            padding: '1px 5px',
            fontSize: '9px',
            fontWeight: 'bold',
            lineHeight: 1
          }}>
            {totalActiveCount}
          </span>
        )}
      </div>

      {isOpen && (
        <div class="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 }}>
          <div class="modal-content" style={{ background: 'white', padding: '24px', borderRadius: '8px', width: '600px', maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2>Active Trigger Cards ({totalActiveCount})</h2>
              <button onClick={() => setIsOpen(false)} style={{ border: 'none', background: 'none', fontSize: '18px', cursor: 'pointer' }}>✕</button>
            </div>

            {triggeredEstimates.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>No estimates in the current view match any active triggers.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {triggeredEstimates.map(({ est, activeTriggers }) => (
                  <div key={est.uniqueId} style={{ position: 'relative', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '8px', background: '#f8fafc' }}>
                    <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#3b82f6', color: 'white', borderRadius: '12px', padding: '2px 8px', fontSize: '10px', fontWeight: 'bold' }}>
                      {activeTriggers.length} active {activeTriggers.length === 1 ? 'trigger' : 'triggers'}
                    </div>
                    <JobCard est={est} onOpen={() => { onOpenJob(est.uniqueId); }} />
                    <div style={{ marginTop: '6px', fontSize: '11px', color: '#475569' }}>
                      <strong>Triggers matched:</strong>
                      <ul>
                        {activeTriggers.map(t => <li key={t.id}>{t.name}</li>)}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};