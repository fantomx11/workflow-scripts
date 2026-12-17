import { useState } from 'preact/hooks';
import { Estimate } from '../classes/Estimate';
import { CustomTrigger } from '../classes/Trigger';
import { getActiveTriggersForEstimate } from '../modules/triggerEvaluator';
import { KanbanPhases } from '../modules/enums';
import { JobCard } from './JobCard';
import type { ComplianceTask } from '../modules/compliance';

interface TriggerNotificationProps {
  estimates: Estimate[];
  triggers: CustomTrigger[];
  complianceTasks?: ComplianceTask[] | null;
  activeEstimator: string;
  selectedDivs?: string[];
  onOpenJob: (est: Estimate) => void;
  onOpenEditor: () => void;
}

interface ActiveItem {
  id: string;
  label: string;
  kind: 'trigger' | 'compliance';
}

export const TriggerNotificationBell = ({
  estimates,
  triggers,
  activeEstimator,
  selectedDivs,
  onOpenJob,
  onOpenEditor,
  complianceTasks,
}: TriggerNotificationProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTriggerIds, setSelectedTriggerIds] = useState<string[]>([]);

  const toggleTriggerFilter = (triggerId: string) => {
    setSelectedTriggerIds(prev =>
      prev.includes(triggerId)
        ? prev.filter(id => id !== triggerId)
        : [...prev, triggerId]
    );
  };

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


const normalizedActiveEstimator = (activeEstimator || '').trim().toLowerCase();
const isEstimatorFiltered = activeEstimator !== 'All' && normalizedActiveEstimator !== '';

const complianceByJob = new Map<string, ComplianceTask[]>();
for (const task of complianceTasks ?? []) {
  if (!task.jobNumber) continue;

  if (isEstimatorFiltered) {
    const taskEstimator = (task.estimatorName || '').trim().toLowerCase();
    if (taskEstimator !== normalizedActiveEstimator) {
      continue;
    }
  }

  const existing = complianceByJob.get(task.jobNumber) || [];
  existing.push(task);
  complianceByJob.set(task.jobNumber, existing);
}

  const triggeredEstimates = filteredEstimates
    .map((est) => {
      const matchedTriggers: ActiveItem[] = getActiveTriggersForEstimate(est, triggers).map((t) => ({
        id: `trg:${t.id}`,
        label: t.name,
        kind: 'trigger',
      }));

      const matchedCompliance: ActiveItem[] = (est.jobNumber ? complianceByJob.get(est.jobNumber) || [] : []).map(
        (task, idx) => ({
          id: `cmp:${task.actionTitle}`,
          label: `Compliance: ${task.actionTitle}`,
          kind: 'compliance',
        })
      );

      return {
        est,
        activeItems: [...matchedTriggers, ...matchedCompliance],
      };
    })
    .filter((item) => item.activeItems.length > 0);

  const availableFilterItems = Array.from(
    new Map(
      triggeredEstimates
        .flatMap((item) => item.activeItems)
        .map((item) => [item.id, item])
    ).values()
  );

  const visibleTriggeredEstimates =
    selectedTriggerIds.length === 0
      ? triggeredEstimates
      : triggeredEstimates.filter((item) =>
          item.activeItems.some((t) => selectedTriggerIds.includes(t.id))
        );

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
        <div
          class="modal-overlay"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 2000,
          }}
        >
          <div
            class="modal-content"
            style={{
              background: 'white',
              padding: '20px 24px',
              borderRadius: '8px',
              width: '600px',
              maxHeight: '80vh',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            {/* Non-scrolling top section: Title, X button, and filter tags */}
            <div style={{ flexShrink: 0, borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h2 style={{ margin: 0 }}>
                  Active Trigger Cards ({visibleTriggeredEstimates.length}
                  {selectedTriggerIds.length > 0 ? ` of ${totalActiveCount}` : ''})
                </h2>
                <button
                  onClick={() => setIsOpen(false)}
                  style={{ border: 'none', background: 'none', fontSize: '18px', cursor: 'pointer' }}
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              {availableFilterItems.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                  {availableFilterItems.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <label
                        htmlFor="trigger-modal-filter"
                        style={{ fontSize: '11px', fontWeight: 600, color: '#475569' }}
                      >
                        Filter:
                      </label>
                      <select
                        id="trigger-modal-filter"
                        value={selectedTriggerIds[0] || ''}
                        onChange={(e) => {
                          const val = (e.currentTarget as HTMLSelectElement).value;
                          setSelectedTriggerIds(val ? [val] : []);
                        }}
                        style={{
                          flex: 1,
                          padding: '6px 10px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          background: '#f8fafc',
                          color: '#1e293b',
                          fontSize: '12px',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="">All active ({totalActiveCount})</option>
                        {availableFilterItems.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.label}
                          </option>
                        ))}
                      </select>
                      {selectedTriggerIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedTriggerIds([])}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            background: 'transparent',
                            border: 'none',
                            color: '#64748b',
                            textDecoration: 'underline',
                            cursor: 'pointer',
                          }}
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  )}

                  {selectedTriggerIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedTriggerIds([])}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '999px',
                        fontSize: '11px',
                        background: 'transparent',
                        border: 'none',
                        color: '#64748b',
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Scrollable job cards area only */}
            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '4px' }}>
              {visibleTriggeredEstimates.length === 0 ? (
                <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>
                  No estimates in the current view match the selected triggers.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {visibleTriggeredEstimates.map(({ est, activeItems }) => (
                    <div
                      key={est.uniqueId}
                      style={{
                        position: 'relative',
                        border: '1px solid #e2e8f0',
                        borderRadius: '6px',
                        padding: '8px',
                        background: '#f8fafc',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          background: '#3b82f6',
                          color: 'white',
                          borderRadius: '12px',
                          padding: '2px 8px',
                          fontSize: '10px',
                          fontWeight: 'bold',
                        }}
                      >
                        {activeItems.length} active {activeItems.length === 1 ? 'trigger' : 'triggers'}
                      </div>
                      <JobCard est={est} onOpen={() => onOpenJob(est)} />
                      <div style={{ marginTop: '6px', fontSize: '11px', color: '#475569' }}>
                        <strong>Triggers matched:</strong>
                        <ul>
                          {activeItems.map((item, i) => (
                            <li key={`${item.id}-${i}`}>{item.label}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};