import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Play, CheckCircle2, AlertTriangle, X, Layers, Clock, ArrowRight } from 'lucide-react';
import api from '../services/api';

function SprintManager({ projectId, onSprintChange }) {
  const [sprints, setSprints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Sprint Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Complete Sprint Modal
  const [completeSprintId, setCompleteSprintId] = useState(null);
  const [moveIncompleteTasks, setMoveIncompleteTasks] = useState(false);
  const [completeLoading, setCompleteLoading] = useState(false);
  const [completeError, setCompleteError] = useState('');

  const fetchSprints = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/projects/${projectId}/sprints`);
      if (res.success) {
        setSprints(res.data || []);
      }
    } catch (err) {
      setError('Failed to load sprints');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSprints();
  }, [projectId]);

  const handleCreateSprint = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    try {
      const payload = { name, goal: goal || null };
      if (startDate) payload.startDate = new Date(startDate).toISOString();
      if (endDate) payload.endDate = new Date(endDate).toISOString();

      await api.post(`/projects/${projectId}/sprints`, payload);
      setShowCreateModal(false);
      setName('');
      setGoal('');
      setStartDate('');
      setEndDate('');
      fetchSprints();
      if (onSprintChange) onSprintChange('CREATED');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create sprint');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleStartSprint = async (sprintId) => {
    try {
      await api.patch(`/projects/${projectId}/sprints/${sprintId}/start`);
      fetchSprints();
      if (onSprintChange) onSprintChange('STARTED');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to start sprint');
    }
  };

  const handleCompleteSprint = async (e) => {
    e.preventDefault();
    setCompleteLoading(true);
    setCompleteError('');
    try {
      await api.patch(`/projects/${projectId}/sprints/${completeSprintId}/complete`, {
        moveIncompleteTasks,
      });
      setCompleteSprintId(null);
      setMoveIncompleteTasks(false);
      fetchSprints();
      if (onSprintChange) onSprintChange('COMPLETED');
    } catch (err) {
      setCompleteError(err.response?.data?.error || 'Failed to complete sprint');
    } finally {
      setCompleteLoading(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6" style={{ paddingBottom: '1.25rem', borderBottom: '1px solid #E2E8F0' }}>
        <div>
          <h2 style={{ marginBottom: '0.25rem' }}>Sprint Management</h2>
          <p className="text-secondary text-sm">Plan and track your sprints</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
          <Plus size={16} />
          <span>Create Sprint</span>
        </button>
      </div>

      {error && <div className="card mb-6" style={{ color: '#DC2626', backgroundColor: '#FEE2E2', border: '1px solid #FECACA' }}>{error}</div>}

      {loading ? (
        <div className="text-secondary" style={{ padding: '3rem 0', textAlign: 'center' }}>Loading sprints...</div>
      ) : sprints.length === 0 ? (
        <div className="card text-center" style={{ padding: '3.5rem 2rem', maxWidth: '520px', margin: '1rem auto', borderStyle: 'dashed', borderColor: '#CBD5E1' }}>
          <div style={{ width: '52px', height: '52px', backgroundColor: '#EFF6FF', color: '#2563EB', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Calendar size={26} />
          </div>
          <h3 style={{ marginBottom: '0.5rem', color: '#0F172A' }}>No Sprints Planned</h3>
          <p className="text-secondary mb-6 text-sm" style={{ maxWidth: '360px', margin: '0 auto' }}>
            Create a sprint to start planning your work.
          </p>
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
            <Plus size={16} />
            <span>Plan First Sprint</span>
          </button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.5rem' }}>
          {sprints.map((sprint) => {
            const taskCount = sprint._count?.tasks || 0;
            const isActive = sprint.status === 'ACTIVE';
            const isCompleted = sprint.status === 'COMPLETED';

            return (
              <div
                key={sprint.id}
                className="card flex flex-col justify-between"
                style={{
                  padding: '1.75rem',
                  borderRadius: '12px',
                  border: '1px solid #E2E8F0',
                  borderLeft: isActive ? '4px solid #14B8A6' : '1px solid #E2E8F0',
                  backgroundColor: '#FFFFFF',
                  boxShadow: isActive ? '0 4px 12px rgba(20, 184, 166, 0.08)' : '0 1px 3px rgba(0,0,0,.06)'
                }}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className={`badge ${isActive ? 'badge-approved' : isCompleted ? 'badge-domain' : 'badge-pending'}`} style={{ fontWeight: 600 }}>
                      {isActive && <Play size={10} style={{ fill: 'currentColor' }} />}
                      {isCompleted && <CheckCircle2 size={12} />}
                      {!isActive && !isCompleted && <Clock size={12} />}
                      <span>{sprint.status}</span>
                    </span>
                    <span className="flex items-center gap-1 text-secondary text-sm" style={{ fontWeight: 500 }}>
                      <Layers size={14} className="text-muted" />
                      <span>{taskCount} {taskCount === 1 ? 'task' : 'tasks'}</span>
                    </span>
                  </div>

                  <h3 style={{ fontSize: '1.2rem', marginBottom: '0.5rem', color: '#0F172A', fontWeight: 600 }}>
                    {sprint.name}
                  </h3>
                  
                  <p className="text-secondary text-sm mb-6" style={{ minHeight: '40px', color: '#64748B', lineHeight: 1.5 }}>
                    {sprint.goal || 'No specific sprint goal defined.'}
                  </p>

                  {(sprint.startDate || sprint.endDate) && (
                    <div className="flex items-center gap-2 text-xs text-secondary mb-6" style={{ backgroundColor: '#F8FAFC', padding: '0.6rem 0.85rem', borderRadius: '8px', border: '1px solid #F1F5F9' }}>
                      <Calendar size={13} className="text-muted" />
                      <span>
                        {sprint.startDate ? new Date(sprint.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'TBD'}
                      </span>
                      <ArrowRight size={12} className="text-muted" />
                      <span>
                        {sprint.endDate ? new Date(sprint.endDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'TBD'}
                      </span>
                    </div>
                  )}
                </div>

                <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: '1rem', marginTop: 'auto' }}>
                  {sprint.status === 'PLANNED' && (
                    <button
                      onClick={() => handleStartSprint(sprint.id)}
                      className="btn btn-primary flex items-center justify-center gap-2"
                      style={{ width: '100%', padding: '0.65rem' }}
                    >
                      <Play size={15} style={{ fill: 'currentColor' }} />
                      <span>Start Sprint</span>
                    </button>
                  )}
                  {sprint.status === 'ACTIVE' && (
                    <button
                      onClick={() => setCompleteSprintId(sprint.id)}
                      className="btn btn-success flex items-center justify-center gap-2"
                      style={{ width: '100%', padding: '0.65rem' }}
                    >
                      <CheckCircle2 size={16} />
                      <span>Complete Sprint</span>
                    </button>
                  )}
                  {sprint.status === 'COMPLETED' && (
                    <div className="flex items-center justify-center gap-1.5 text-secondary text-sm" style={{ padding: '0.4rem' }}>
                      <CheckCircle2 size={15} className="text-muted" />
                      <span>Completed</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create Sprint Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.2rem' }}>Plan New Sprint</h3>
                <p className="text-secondary text-sm">Set a name, goal and dates</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateSprint}>
              <div className="form-group">
                <label className="form-label">Sprint Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. Sprint 1"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Sprint Goal</label>
                <textarea
                  className="form-textarea"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="What should this sprint achieve?"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Start Date</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">End Date</label>
                  <input
                    type="datetime-local"
                    className="form-input"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={createLoading}>
                  {createLoading ? 'Saving...' : 'Create Sprint'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Complete Sprint Modal */}
      {completeSprintId && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.2rem' }}>Confirm Sprint Completion</h3>
                <p className="text-secondary text-sm">Review before closing</p>
              </div>
              <button onClick={() => setCompleteSprintId(null)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            
            <div style={{ padding: '1.15rem', backgroundColor: '#FEF3C7', border: '1px solid #FDE68A', borderRadius: '10px', marginBottom: '1.5rem', color: '#92400E', fontSize: '0.875rem' }} className="flex items-start gap-3">
              <AlertTriangle size={20} style={{ flexShrink: 0, color: '#D97706', marginTop: '2px' }} />
              <div>
                <strong style={{ display: 'block', marginBottom: '0.25rem', color: '#B45309' }}>Note</strong>
                Unfinished tasks must be moved to the Backlog to complete this sprint.
              </div>
            </div>

            {completeError && (
              <div className="flex items-center gap-2 mb-4" style={{ padding: '0.85rem', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '8px', fontSize: '0.875rem', border: '1px solid #FECACA' }}>
                <AlertTriangle size={16} />
                <span>{completeError}</span>
              </div>
            )}

            <form onSubmit={handleCompleteSprint}>
              <div className="flex items-center gap-3" style={{ padding: '0.85rem 1rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <input
                  type="checkbox"
                  id="moveInc"
                  checked={moveIncompleteTasks}
                  onChange={(e) => setMoveIncompleteTasks(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: '#14B8A6', cursor: 'pointer' }}
                />
                <label htmlFor="moveInc" style={{ fontSize: '0.9rem', cursor: 'pointer', color: '#0F172A', fontWeight: 500 }}>
                  Move unfinished tasks to <strong>Backlog</strong> column
                </label>
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setCompleteSprintId(null)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-success flex items-center gap-2" disabled={completeLoading}>
                  <CheckCircle2 size={16} />
                  <span>{completeLoading ? 'Completing...' : 'Confirm & Complete'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SprintManager;
