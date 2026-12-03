import React, { useState, useEffect } from 'react';
import { X, CheckSquare, MessageSquare, Settings, Trash2, User, Flag, ArrowUp, ArrowDown, Plus, Clock, Layout } from 'lucide-react';
import api from '../services/api';

function TaskModal({ projectId, task: initialTask, columns, members: projectMembers = [], onClose, onUpdated, onMoved, onDeleted }) {
  const [task, setTask] = useState(initialTask);
  const [loading, setLoading] = useState(false);
  const [subtasks, setSubtasks] = useState([]);
  const [comments, setComments] = useState([]);

  // Forms
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newCommentContent, setNewCommentContent] = useState('');
  const [selectedColumnId, setSelectedColumnId] = useState(initialTask.columnId);
  const [selectedPriority, setSelectedPriority] = useState(initialTask.priority);
  const [selectedAssigneeId, setSelectedAssigneeId] = useState(initialTask.assigneeId || '');

  const userStr = localStorage.getItem('user');
  const currentUser = userStr ? JSON.parse(userStr) : null;

  const fetchModalData = async () => {
    try {
      // task details come from initialTask (already on board) — no extra GET /tasks/:id
      const [resS, resC] = await Promise.all([
        api.get(`/projects/${projectId}/tasks/${initialTask.id}/subtasks`),
        api.get(`/projects/${projectId}/tasks/${initialTask.id}/comments`),
      ]);
      if (resS.success) setSubtasks(resS.data || []);
      if (resC.success) setComments(resC.data || []);
    } catch (err) {
      console.error('Error fetching modal data:', err);
    }
  };

  useEffect(() => {
    fetchModalData();
  }, [initialTask.id]);

  const handleMoveColumn = async (e) => {
    const targetColId = e.target.value;
    setSelectedColumnId(targetColId);
    try {
      const res = await api.patch(`/projects/${projectId}/tasks/${task.id}/move`, {
        columnId: targetColId,
        position: 0,
      });
      if (onMoved) onMoved(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to move task');
      setSelectedColumnId(task.columnId);
    }
  };

  const handleUpdateMeta = async () => {
    setLoading(true);
    try {
      const res = await api.patch(`/projects/${projectId}/tasks/${task.id}`, {
        priority: selectedPriority,
        assigneeId: selectedAssigneeId ? selectedAssigneeId : null,
      });
      if (onUpdated) onUpdated(res.data);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update task');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTask = async () => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await api.delete(`/projects/${projectId}/tasks/${task.id}`);
      if (onDeleted) onDeleted(task.id);
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete task');
    }
  };

  // Subtask handlers
  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    try {
      const res = await api.post(`/projects/${projectId}/tasks/${task.id}/subtasks`, {
        title: newSubtaskTitle.trim(),
      });
      setNewSubtaskTitle('');
      if (res.success && res.data) {
        setSubtasks((prev) => [...prev, res.data]);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add subtask');
    }
  };

  const handleToggleSubtask = async (subtaskId) => {
    // Optimistic local toggle — update state immediately, sync server in background
    setSubtasks((prev) =>
      prev.map((s) => (s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s))
    );
    try {
      await api.patch(`/projects/${projectId}/tasks/${task.id}/subtasks/${subtaskId}/toggle`);
    } catch (err) {
      // Revert on failure
      setSubtasks((prev) =>
        prev.map((s) => (s.id === subtaskId ? { ...s, isCompleted: !s.isCompleted } : s))
      );
      alert(err.response?.data?.error || 'Failed to toggle subtask');
    }
  };

  const handleDeleteSubtask = async (subtaskId) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== subtaskId));
    try {
      await api.delete(`/projects/${projectId}/tasks/${task.id}/subtasks/${subtaskId}`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete subtask');
      // re-fetch to restore correct state on failure
      fetchModalData();
    }
  };

  const handleMoveSubtask = async (subtaskId, currentPos, direction) => {
    const newPos = direction === 'up' ? Math.max(0, currentPos - 1) : currentPos + 1;
    try {
      await api.patch(`/projects/${projectId}/tasks/${task.id}/subtasks/${subtaskId}/reorder`, {
        newPosition: newPos,
      });
      // Re-fetch only the subtask list (single lightweight call) to get accurate positions
      const resS = await api.get(`/projects/${projectId}/tasks/${initialTask.id}/subtasks`);
      if (resS.success) setSubtasks(resS.data || []);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to reorder subtask');
    }
  };

  // Comment handlers
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newCommentContent.trim()) return;
    try {
      const res = await api.post(`/projects/${projectId}/tasks/${task.id}/comments`, {
        content: newCommentContent.trim(),
      });
      setNewCommentContent('');
      if (res.success && res.data) {
        setComments((prev) => [...prev, res.data]);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    setComments((prev) => prev.filter((c) => c.id !== commentId));
    try {
      await api.delete(`/projects/${projectId}/tasks/${task.id}/comments/${commentId}`);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to delete comment');
      fetchModalData();
    }
  };

  const completedSubtasksCount = subtasks.filter(s => s.isCompleted).length;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: '760px', padding: '2.5rem' }}>
        
        {/* Header */}
        <div className="modal-header" style={{ marginBottom: '2rem', paddingBottom: '1.25rem' }}>
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="badge badge-domain" style={{ fontSize: '0.7rem' }}>Task #{task.id.slice(-6)}</span>
              <span className="text-muted text-xs">Created by {task.createdBy?.name || 'Unknown'}</span>
            </div>
            <h2 style={{ fontSize: '1.6rem', color: '#0F172A', lineHeight: 1.3 }}>{task.title}</h2>
          </div>
          <button onClick={onClose} className="close-btn">
            <X size={22} />
          </button>
        </div>

        {/* SECTION 1: DETAILS */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div className="flex items-center gap-2 mb-4">
            <Settings size={18} className="text-secondary" />
            <h3 style={{ fontSize: '1.15rem', color: '#0F172A', fontWeight: 600 }}>Task Details</h3>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', backgroundColor: '#F8FAFC', padding: '1.5rem', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '1.25rem' }}>
            <div>
              <label className="form-label flex items-center gap-1.5 mb-1.5 text-xs text-secondary">
                <Layout size={13} />
                <span>Status</span>
              </label>
              <select className="form-select text-sm" value={selectedColumnId} onChange={handleMoveColumn} style={{ backgroundColor: '#FFFFFF', fontWeight: 500 }}>
                {columns.map((col) => (
                  <option key={col.id} value={col.id}>{col.name} ({col.mappedStatus})</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="form-label flex items-center gap-1.5 mb-1.5 text-xs text-secondary">
                <Flag size={13} />
                <span>Priority</span>
              </label>
              <select className="form-select text-sm" value={selectedPriority} onChange={(e) => setSelectedPriority(e.target.value)} style={{ backgroundColor: '#FFFFFF', fontWeight: 500 }}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>
            
            <div>
              <label className="form-label flex items-center gap-1.5 mb-1.5 text-xs text-secondary">
                <User size={13} />
                <span>Assignee</span>
              </label>
              <select className="form-select text-sm" value={selectedAssigneeId} onChange={(e) => setSelectedAssigneeId(e.target.value)} style={{ backgroundColor: '#FFFFFF', fontWeight: 500 }}>
                <option value="">Unassigned</option>
                {projectMembers.map((m) => (
                  <option key={m.userId} value={m.userId}>{m.user?.name || m.user?.email}</option>
                ))}
              </select>
            </div>
            
            <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid #E2E8F0' }}>
              <button onClick={handleDeleteTask} className="btn btn-danger btn-sm flex items-center gap-1.5">
                <Trash2 size={14} />
                <span>Delete Task</span>
              </button>
              <button onClick={handleUpdateMeta} className="btn btn-primary btn-sm" disabled={loading}>
                <span>{loading ? 'Saving...' : 'Save'}</span>
              </button>
            </div>
          </div>

          {task.description && (
            <div>
              <label className="form-label text-xs text-secondary mb-1.5" style={{ display: 'block' }}>Description</label>
              <div style={{ backgroundColor: '#FFFFFF', padding: '1.25rem', borderRadius: '10px', fontSize: '0.925rem', whiteSpace: 'pre-wrap', border: '1px solid #E2E8F0', color: '#334155', lineHeight: 1.6 }}>
                {task.description}
              </div>
            </div>
          )}
        </div>

        <hr style={{ borderColor: '#E2E8F0', margin: '2.5rem 0' }} />

        {/* SECTION 2: SUBTASKS */}
        <div style={{ marginBottom: '2.5rem' }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CheckSquare size={18} className="text-secondary" />
              <h3 style={{ fontSize: '1.15rem', color: '#0F172A', fontWeight: 600 }}>
                Subtasks ({completedSubtasksCount}/{subtasks.length})
              </h3>
            </div>
            <span className="text-secondary text-xs" style={{ backgroundColor: '#F1F5F9', padding: '0.25rem 0.65rem', borderRadius: '6px' }}>
              Own tasks or managers
            </span>
          </div>

          <form onSubmit={handleAddSubtask} className="flex gap-2.5 mb-4">
            <input
              type="text"
              className="form-input text-sm"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              placeholder="Add a subtask..."
              style={{ backgroundColor: '#FFFFFF' }}
            />
            <button type="submit" className="btn btn-secondary btn-sm flex items-center gap-1.5">
              <Plus size={15} />
              <span>Add Subtask</span>
            </button>
          </form>

          {subtasks.length === 0 ? (
            <div className="text-center text-muted text-sm" style={{ padding: '1.5rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px dashed #E2E8F0' }}>
              No subtasks created yet. Break this task down into smaller steps.
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {subtasks.map((sub) => (
                <div key={sub.id} className="flex items-center justify-between" style={{ backgroundColor: '#FFFFFF', padding: '0.75rem 1rem', borderRadius: '8px', border: '1px solid #E2E8F0', boxShadow: '0 1px 2px rgba(0,0,0,0.02)' }}>
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={sub.isCompleted}
                      onChange={() => handleToggleSubtask(sub.id)}
                      style={{ width: '18px', height: '18px', accentColor: '#14B8A6', cursor: 'pointer' }}
                    />
                    <span style={{ textDecoration: sub.isCompleted ? 'line-through' : 'none', color: sub.isCompleted ? '#94A3B8' : '#0F172A', fontSize: '0.925rem', fontWeight: 500 }}>
                      {sub.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button onClick={() => handleMoveSubtask(sub.id, sub.position, 'up')} className="btn-icon" title="Move Up"><ArrowUp size={14} /></button>
                    <button onClick={() => handleMoveSubtask(sub.id, sub.position, 'down')} className="btn-icon" title="Move Down"><ArrowDown size={14} /></button>
                    <button onClick={() => handleDeleteSubtask(sub.id)} className="btn-icon" style={{ color: '#EF4444' }} title="Delete Subtask"><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <hr style={{ borderColor: '#E2E8F0', margin: '2.5rem 0' }} />

        {/* SECTION 3: COMMENTS */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-secondary" />
              <h3 style={{ fontSize: '1.15rem', color: '#0F172A', fontWeight: 600 }}>
                Discussion ({comments.length})
              </h3>
            </div>
          </div>

          <form onSubmit={handleAddComment} className="flex gap-2.5 mb-5">
            <input
              type="text"
              className="form-input text-sm"
              value={newCommentContent}
              onChange={(e) => setNewCommentContent(e.target.value)}
              placeholder="Write a comment or update for the team..."
              style={{ backgroundColor: '#FFFFFF' }}
            />
            <button type="submit" className="btn btn-primary btn-sm flex items-center gap-1.5" style={{ padding: '0.55rem 1.1rem' }}>
              <span>Post Comment</span>
            </button>
          </form>

          {comments.length === 0 ? (
            <div className="text-center text-muted text-sm" style={{ padding: '2rem', backgroundColor: '#F8FAFC', borderRadius: '8px', border: '1px dashed #E2E8F0' }}>
              No comments yet.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {comments.map((com) => (
                <div key={com.id} style={{ backgroundColor: '#F8FAFC', padding: '1rem 1.25rem', borderRadius: '10px', border: '1px solid #E2E8F0' }}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div style={{ width: '24px', height: '24px', backgroundColor: '#CCFBF1', color: '#0F766E', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700 }}>
                        {(com.author?.name || 'T')[0].toUpperCase()}
                      </div>
                      <strong style={{ fontSize: '0.875rem', color: '#0F172A' }}>{com.author?.name || 'Team Member'}</strong>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-muted text-xs flex items-center gap-1">
                        <Clock size={12} />
                        <span>{new Date(com.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      </span>
                      {(currentUser?.id === com.authorId || currentUser?.role === 'PROJECT_MANAGER') && (
                        <button onClick={() => handleDeleteComment(com.id)} className="btn-icon" style={{ color: '#EF4444', padding: '0.2rem' }} title="Delete Comment">
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p style={{ fontSize: '0.925rem', color: '#334155', lineHeight: 1.5, paddingLeft: '2rem' }}>{com.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default TaskModal;
