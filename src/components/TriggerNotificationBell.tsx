import { useState } from 'preact/hooks';
import { Estimate } from '../classes/Estimate';
import { CustomTrigger } from '../classes/Trigger';
import { getActiveTriggersForEstimate } from '../modules/triggerEvaluator';
import { JobCard } from './JobCard';

interface TriggerNotificationProps {
  estimates: Estimate[];
  triggers: CustomTrigger[];
  onOpenJob: (est: Estimate) => void;
  onOpenEditor: () => void;
}

export const TriggerNotificationBell = ({ estimates, triggers, onOpenJob, onOpenEditor }: TriggerNotificationProps) => {
  const [isOpen, setIsOpen] = useState(false);

  // Compute estimates that have at least one active trigger
  const triggeredEstimates = estimates.map(est => ({
    est,
    activeTriggers: getActiveTriggersForEstimate(est, triggers)
  })).filter(item => item.activeTriggers.length > 0);

  const totalActiveCount = triggeredEstimates.length;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', position: 'relative' }}>
      <button 
        class="add-btn" 
        onClick={onOpenEditor}
        style={{ background: '#475569', fontSize: '12px', padding: '6px 12px' }}
      >
        ⚙️ Edit Triggers
      </button>

      <div 
        onClick={() => setIsOpen(true)}
        style={{ position: 'relative', cursor: 'pointer', fontSize: '20px', padding: '4px' }}
        title="Trigger Notifications"
      >
        🔔
        {totalActiveCount > 0 && (
          <span style={{
            position: 'absolute',
            top: 0,
            right: 0,
            background: '#ef4444',
            color: 'white',
            borderRadius: '50%',
            padding: '2px 6px',
            fontSize: '10px',
            fontWeight: 'bold',
            transform: 'translate(25%, -25%)'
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
              <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>No estimates currently match any active triggers.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {triggeredEstimates.map(({ est, activeTriggers }) => (
                  <div key={est.uniqueId} style={{ position: 'relative', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '8px', background: '#f8fafc' }}>
                    <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#3b82f6', color: 'white', borderRadius: '12px', padding: '2px 8px', fontSize: '10px', fontWeight: 'bold' }}>
                      {activeTriggers.length} active {activeTriggers.length === 1 ? 'trigger' : 'triggers'}
                    </div>
                    <JobCard est={est} onOpen={() => { setIsOpen(false); onOpenJob(est); }} />
                    <div style={{ marginTop: '6px', fontSize: '11px', color: '#475569' }}>
                      <strong>Triggers matched:</strong> {activeTriggers.map(t => t.name).join(', ')}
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