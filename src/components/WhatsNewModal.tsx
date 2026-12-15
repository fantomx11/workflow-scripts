import type { ReleaseNote } from '../modules/releaseNotes';

interface WhatsNewModalProps {
  notes: ReleaseNote[];
  onClose: () => void;
}

export const WhatsNewModal = ({ notes, onClose }: WhatsNewModalProps) => {
  if (notes.length === 0) return null;

  return (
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
        zIndex: 2500,
      }}
    >
      <div
        class="modal-content"
        style={{
          background: 'white',
          padding: '24px',
          borderRadius: '8px',
          width: '520px',
          maxWidth: '90vw',
          maxHeight: '80vh',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <h2 style={{ margin: 0 }}>What’s New</h2>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: 'none',
              background: 'none',
              fontSize: '18px',
              cursor: 'pointer',
            }}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {notes.map((note) => (
            <div
              key={note.version}
              style={{
                border: '1px solid #e2e8f0',
                borderRadius: '6px',
                padding: '12px 14px',
                background: '#f8fafc',
              }}
            >
              <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '8px' }}>
                {note.title || `Version ${note.version}`}
              </div>
              <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', color: '#334155' }}>
                {note.highlights.map((item, idx) => (
                  <li key={`${note.version}-${idx}`} style={{ marginBottom: '4px' }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="button"
            class="add-btn"
            onClick={onClose}
            style={{ padding: '6px 14px', fontSize: '12px' }}
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
};