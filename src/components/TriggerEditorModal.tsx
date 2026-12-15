import { useState } from 'preact/hooks';
import { CustomTrigger, FilterGroupNode, FilterCondition, LogicalOperator, ComparisonOperator } from '../classes/Trigger';

interface TriggerEditorModalProps {
  triggers: CustomTrigger[];
  onSave: (triggers: CustomTrigger[]) => void;
  onClose: () => void;
  availableFields: string[];
}

export const TriggerEditorModal = ({ triggers, onSave, onClose, availableFields }: TriggerEditorModalProps) => {
  const [editableTriggers, setEditableTriggers] = useState<CustomTrigger[]>(JSON.parse(JSON.stringify(triggers)));

  const handleAddTrigger = () => {
    const newTrg: CustomTrigger = {
      id: `trg-${Date.now()}`,
      name: 'New Trigger',
      enabled: true,
      rule: {
        id: `grp-${Date.now()}`,
        type: 'group',
        logic: 'AND',
        children: []
      }
    };
    setEditableTriggers([...editableTriggers, newTrg]);
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(editableTriggers, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `kanban-triggers-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          setEditableTriggers(imported);
        } else {
          alert('Invalid trigger file format.');
        }
      } catch (err) {
        alert('Failed to parse JSON file.');
      }
    };
    reader.readAsText(file);
  };

  const updateNodeLogic = (groupNode: FilterGroupNode, newLogic: LogicalOperator) => {
    groupNode.logic = newLogic;
    setEditableTriggers([...editableTriggers]);
  };

  const addConditionToGroup = (groupNode: FilterGroupNode) => {
    const newCond: FilterCondition = {
      id: `cond-${Date.now()}`,
      type: 'condition',
      field: availableFields[0] || 'phase',
      operator: 'Equals',
      value: ''
    };
    groupNode.children.push(newCond);
    setEditableTriggers([...editableTriggers]);
  };

  const addSubGroupToGroup = (groupNode: FilterGroupNode) => {
    const newGrp: FilterGroupNode = {
      id: `grp-${Date.now()}`,
      type: 'group',
      logic: 'OR',
      children: []
    };
    groupNode.children.push(newGrp);
    setEditableTriggers([...editableTriggers]);
  };

  const removeNode = (parent: FilterGroupNode, index: number) => {
    parent.children.splice(index, 1);
    setEditableTriggers([...editableTriggers]);
  };

  const renderNode = (node: FilterGroupNode | FilterCondition, parentGroup?: FilterGroupNode, index?: number) => {
    if (node.type === 'group') {
      return (
        <div class="filter-group-box" style={{ border: '1px solid #cbd5e1', padding: '10px', margin: '8px 0', borderRadius: '6px', background: '#f8fafc' }}>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
            <select 
              value={node.logic} 
              onChange={(e) => updateNodeLogic(node, (e.target as HTMLSelectElement).value as LogicalOperator)}
              style={{ fontWeight: 'bold', padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
            >
              <option value="AND">AND</option>
              <option value="OR">OR</option>
            </select>
            <button class="add-btn" onClick={() => addConditionToGroup(node)}>+ Condition</button>
            <button class="add-btn" style={{ background: '#3b82f6' }} onClick={() => addSubGroupToGroup(node)}>+ Group</button>
            {parentGroup && index !== undefined && (
              <button style={{ background: '#ef4444', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }} onClick={() => removeNode(parentGroup, index)}>X</button>
            )}
          </div>
          <div style={{ paddingLeft: '16px', borderLeft: '2px solid #e2e8f0' }}>
            {node.children.map((child, idx) => renderNode(child, node, idx))}
          </div>
        </div>
      );
    } else {
      return (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', margin: '6px 0', background: 'white', padding: '6px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
          <select 
            value={node.field}
            onChange={(e) => { node.field = (e.target as HTMLSelectElement).value; setEditableTriggers([...editableTriggers]); }}
            style={{ padding: '4px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          >
            {availableFields.map(f => <option key={f} value={f}>{f}</option>)}
          </select>

          <input
            style={{ padding: '4px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
            type="text"
            list="trigger-available-fields"
            value={node.field ?? ''}
            placeholder="Type or pick a field name..."
            onInput={(e) => {
              node.field = (e.currentTarget as HTMLInputElement).value;
              setEditableTriggers([...editableTriggers]);
            }}
          />
          <datalist id="trigger-available-fields">
            {availableFields.map((field) => (
              <option key={field} value={field} />
            ))}
          </datalist>
          <select 
            value={node.operator}
            onChange={(e) => { node.operator = (e.target as HTMLSelectElement).value as ComparisonOperator; setEditableTriggers([...editableTriggers]); }}
            style={{ padding: '4px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          >
            <option value="Equals">Equals</option>
            <option value="NotEqualTo">Not Equal To</option>
            <option value="GreaterThan">Greater Than</option>
            <option value="LessThan">Less Than</option>
            <option value="Contains">Contains</option>
            <option value="StartsWith">Starts With</option>
            <option value="EndsWith">Ends With</option>
          </select>
          <input 
            type="text" 
            value={node.value} 
            onInput={(e) => { node.value = (e.target as HTMLInputElement).value; setEditableTriggers([...editableTriggers]); }}
            placeholder="Value (e.g. today - 2, Review)"
            style={{ flex: 1, padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
          />
          {parentGroup && index !== undefined && (
            <button style={{ background: '#ef4444', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }} onClick={() => removeNode(parentGroup, index)}>X</button>
          )}
        </div>
      );
    }
  };

  return (
    <div class="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 2000 }}>
      <div class="modal-content" style={{ background: 'white', padding: '24px', borderRadius: '8px', width: '700px', maxHeight: '80vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2>Configure Custom Triggers</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button class="add-btn" style={{ background: '#0ea5e9' }} onClick={handleExportJSON}>📥 Export JSON</button>
            <label class="add-btn" style={{ background: '#64748b', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
              📤 Import JSON
              <input type="file" accept=".json" onChange={handleImportJSON} style={{ display: 'none' }} />
            </label>
          </div>
        </div>

        <button class="add-btn" onClick={handleAddTrigger} style={{ marginBottom: '16px' }}>+ Add Trigger</button>
        
        {editableTriggers.map((trg, trgIdx) => (
          <div key={trg.id} style={{ border: '1px solid #cbd5e1', padding: '16px', borderRadius: '6px', marginBottom: '16px', background: '#fff' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '12px' }}>
              <input 
                type="text" 
                value={trg.name} 
                onInput={(e) => { trg.name = (e.target as HTMLInputElement).value; setEditableTriggers([...editableTriggers]); }}
                style={{ flex: 1, padding: '6px', fontWeight: 'bold', borderRadius: '4px', border: '1px solid #cbd5e1' }}
                placeholder="Trigger Name (e.g. Update follow up date)"
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <input 
                  type="checkbox" 
                  checked={trg.enabled} 
                  onChange={(e) => { trg.enabled = (e.target as HTMLInputElement).checked; setEditableTriggers([...editableTriggers]); }}
                /> Enabled
              </label>
              <button 
                style={{ background: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}
                onClick={() => { editableTriggers.splice(trgIdx, 1); setEditableTriggers([...editableTriggers]); }}
              >
                Delete Trigger
              </button>
            </div>
            {renderNode(trg.rule)}
          </div>
        ))}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
          <button onClick={onClose} style={{ padding: '8px 16px', borderRadius: '4px', border: '1px solid #cbd5e1', background: '#f1f5f9', cursor: 'pointer' }}>Cancel</button>
          <button class="add-btn" onClick={() => onSave(editableTriggers)}>Save Triggers</button>
        </div>
      </div>
    </div>
  );
};