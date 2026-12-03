import React, { useState, useEffect } from 'react';
import { X, Plus, Flag, User, Calendar, FileText, AlignLeft } from 'lucide-react';
import api from '../services/api';

function CreateTaskModal({ projectId, workflowType, members = [], onClose, onCreated }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [assigneeId, setAssigneeId] = useState('');
  const [sprintId, setSprintId] = useState('');
  const [loading, setLoading] = useState(false);

  const [sprints, setSprints] = useState([]);

  useEffect(() => {
    // Load sprints if SCRUM
    if (workflowType === 'SCRUM') {
      api.get(`/projects/${projectId}/sprints`).then((res) => {
        if (res.success) {
          // Allow assigning to PLANNED or ACTIVE sprints
          setSprints((res.data || []).filter(s => s.status !== 'COMPLETED'));
        }
      }).catch(()=>{});
    }
  }, [projectId, workflowType]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
      };
      if (assigneeId) payload.assigneeId = assigneeId;
      if (sprintId && workflowType === 'SCRUM') payload.sprintId = sprintId;

      const res = await api.post(`/projects/${projectId}/tasks`, payload);
      onCreated(res.data);
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create task');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '560px', padding: '2.25rem' }}>
        <div className="modal-header" style={{ marginBottom: '1.75rem' }}>
          <div>
            <h3 style={{ fontSize: '1.35rem', marginBottom: '0.2rem', color: '#0F172A' }}>Create New Task</h3>
            <p className="text-secondary text-sm">Add a task to the board</p>
          </div>
          <button onClick={onClose} className="close-btn">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label flex items-center gap-1.5">
              <FileText size={14} className="text-muted" />
              <span>Task Title</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Implement user authentication endpoint"
            />
          </div>
          
          <div className="form-group">
            <label className="form-label flex items-center gap-1.5">
              <AlignLeft size={14} className="text-muted" />
              <span>Description</span>
            </label>
            <textarea
              className="form-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details..."
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
            <div className="form-group">
              <label className="form-label flex items-center gap-1.5">
                <Flag size={14} className="text-muted" />
                <span>Priority</span>
              </label>
              <select
                className="form-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
              >
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label flex items-center gap-1.5">
                <User size={14} className="text-muted" />
                <span>Assignee</span>
              </label>
              <select
                className="form-select"
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value)}
              >
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.user?.name || m.user?.email} ({m.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {workflowType === 'SCRUM' && (
            <div className="form-group mt-1">
              <label className="form-label flex items-center gap-1.5">
                <Calendar size={14} className="text-muted" />
                <span>Assign to Sprint</span>
              </label>
              <select
                className="form-select"
                value={sprintId}
                onChange={(e) => setSprintId(e.target.value)}
              >
                <option value="">No Sprint (Backlog)</option>
                {sprints.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.status})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 mt-6 pt-4" style={{ borderTop: '1px solid #E2E8F0' }}>
            <button type="button" onClick={onClose} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn btn-primary flex items-center gap-1.5" disabled={loading}>
              <Plus size={16} />
              <span>{loading ? 'Creating...' : 'Create Task'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateTaskModal;
