import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, ArrowRight, UserPlus, Folder, Layout, Calendar, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import Navbar from '../components/Navbar';

function Dashboard() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Project Modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [workflowType, setWorkflowType] = useState('SCRUM');
  const [projectType, setProjectType] = useState('COLLEGE');
  const [createLoading, setCreateLoading] = useState(false);

  // Invite Member Modal state
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteProjectId, setInviteProjectId] = useState(null);
  const [inviteUserId, setInviteUserId] = useState('');
  const [inviteRole, setInviteRole] = useState('TEAM_MEMBER');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteMsg, setInviteMsg] = useState('');

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await api.get('/projects');
      if (res.success) {
        setProjects(res.data || []);
      }
    } catch (err) {
      setError('Failed to load projects. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setCreateLoading(true);
    try {
      await api.post('/projects', { name, description, workflowType, projectType });
      setShowCreateModal(false);
      setName('');
      setDescription('');
      fetchProjects();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to create project');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleInviteMember = async (e) => {
    e.preventDefault();
    setInviteLoading(true);
    setInviteMsg('');
    try {
      await api.post(`/projects/${inviteProjectId}/members`, {
        userId: inviteUserId,
        role: inviteRole,
      });
      setInviteMsg('✅ Member added successfully!');
      setInviteUserId('');
      setTimeout(() => {
        setShowInviteModal(false);
        setInviteMsg('');
      }, 1500);
    } catch (err) {
      setInviteMsg(`❌ ${err.response?.data?.error || 'Failed to add member'}`);
    } finally {
      setInviteLoading(false);
    }
  };

  return (
    <div className="app-container">
      <Navbar />
      <div className="main-content">
        <div className="flex items-center justify-between mb-6" style={{ paddingBottom: '1.5rem', borderBottom: '1px solid #E2E8F0' }}>
          <div>
            <h1 style={{ marginBottom: '0.35rem' }}>Projects</h1>
            <p className="text-secondary text-sm">Manage your projects</p>
          </div>
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
            <Plus size={16} />
            <span>Create Project</span>
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 mb-6" style={{ padding: '1rem', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '10px', border: '1px solid #FECACA' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="text-secondary" style={{ padding: '3rem 0', textAlign: 'center' }}>Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="card text-center" style={{ padding: '4rem 2rem', maxWidth: '540px', margin: '2rem auto', borderStyle: 'dashed', borderColor: '#CBD5E1' }}>
            <div style={{ width: '56px', height: '56px', backgroundColor: '#CCFBF1', color: '#0F766E', borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
              <Folder size={28} />
            </div>
            <h3 style={{ marginBottom: '0.5rem', color: '#0F172A' }}>No projects yet</h3>
            <p className="text-secondary mb-6 text-sm" style={{ maxWidth: '380px', margin: '0 auto 1.5rem' }}>
              Create a project to get started.
            </p>
            <button onClick={() => setShowCreateModal(true)} className="btn btn-primary">
              <Plus size={16} />
              <span>Create Your First Project</span>
            </button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: '1.75rem' }}>
            {projects.map((proj) => {
              const taskCount = proj._count?.tasks || 0;
              const memberCount = proj._count?.members || 1;
              const sprintStatus = proj.workflowType === 'SCRUM' ? 'Active Sprint' : 'Kanban';

              return (
                <div key={proj.id} className="card card-hover flex flex-col justify-between" style={{ padding: '1.75rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <span className={`badge ${proj.workflowType === 'SCRUM' ? 'badge-scrum' : 'badge-kanban'}`}>
                          <Layout size={12} />
                          <span>{proj.workflowType}</span>
                        </span>
                        <span className="badge badge-domain">
                          {proj.projectType}
                        </span>
                      </div>
                      <span className="badge" style={{ backgroundColor: '#F1F5F9', color: '#475569', fontWeight: 500 }}>
                        <Calendar size={12} />
                        <span>{sprintStatus}</span>
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem', color: '#0F172A', fontWeight: 600 }}>
                      {proj.name}
                    </h3>
                    
                    <p className="text-secondary text-sm mb-6" style={{ minHeight: '44px', whiteSpace: 'pre-wrap', lineHeight: 1.5, color: '#64748B' }}>
                      {proj.description || 'No project description provided.'}
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.85rem 0', borderTop: '1px solid #F1F5F9', borderBottom: '1px solid #F1F5F9', marginBottom: '1.25rem', fontSize: '0.8125rem' }} className="text-secondary">
                      <div className="flex items-center gap-1.5" title="Project Creator">
                        <span style={{ color: '#94A3B8' }}>Created by</span>
                        <strong style={{ color: '#334155', fontWeight: 600 }}>{proj.createdBy?.name || 'Unknown'}</strong>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1" title="Tasks">
                          <strong style={{ color: '#0F172A' }}>{taskCount}</strong> tasks
                        </span>
                        <span className="flex items-center gap-1" title="Team Members">
                          <Users size={13} className="text-muted" />
                          <strong style={{ color: '#0F172A' }}>{memberCount}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2.5">
                      <button
                        onClick={() => navigate(`/project/${proj.id}`)}
                        className="btn btn-primary"
                        style={{ flex: 1, padding: '0.65rem 1rem' }}
                      >
                        <span>Open Project</span>
                        <ArrowRight size={15} />
                      </button>
                      <button
                        onClick={() => { setInviteProjectId(proj.id); setShowInviteModal(true); }}
                        className="btn btn-secondary"
                        style={{ padding: '0.65rem 0.85rem' }}
                        title="Add Member"
                      >
                        <UserPlus size={16} />
                        <span>Invite</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Project Modal */}
      {showCreateModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.2rem' }}>Create Project</h3>
                <p className="text-secondary text-sm">Set up your project and workflow</p>
              </div>
              <button onClick={() => setShowCreateModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label className="form-label">Project Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. LimFlow Core Platform"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this project about?"
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Workflow</label>
                  <select
                    className="form-select"
                    value={workflowType}
                    onChange={(e) => setWorkflowType(e.target.value)}
                  >
                    <option value="SCRUM">Scrum</option>
                    <option value="KANBAN">Kanban</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Project Type</label>
                  <select
                    className="form-select"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                  >
                    <option value="COLLEGE">College Project</option>
                    <option value="HACKATHON">Hackathon</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={createLoading}>
                  {createLoading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invite Member Modal */}
      {showInviteModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '480px' }}>
            <div className="modal-header">
              <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '0.2rem' }}>Add Member</h3>
                <p className="text-secondary text-sm">Add a teammate and choose their role</p>
              </div>
              <button onClick={() => setShowInviteModal(false)} className="close-btn">
                <X size={20} />
              </button>
            </div>
            <p className="text-secondary text-sm mb-6" style={{ backgroundColor: '#F8FAFC', padding: '0.85rem', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
              Enter a user ID to add them to this project.
            </p>
            {inviteMsg && (
              <div className="flex items-center gap-2 mb-4" style={{ padding: '0.85rem', borderRadius: '8px', backgroundColor: inviteMsg.includes('✅') ? '#D1FAE5' : '#FEE2E2', color: inviteMsg.includes('✅') ? '#065F46' : '#DC2626', fontSize: '0.875rem' }}>
                {inviteMsg.includes('✅') ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{inviteMsg.replace('✅ ', '').replace('❌ ', '')}</span>
              </div>
            )}
            <form onSubmit={handleInviteMember}>
              <div className="form-group">
                <label className="form-label">User ID</label>
                <input
                  type="text"
                  className="form-input"
                  value={inviteUserId}
                  onChange={(e) => setInviteUserId(e.target.value)}
                  required
                  placeholder="Paste user ID"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select
                  className="form-select"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                >
                  <option value="TEAM_MEMBER">Team Member</option>
                  <option value="TEAM_LEAD">Team Lead</option>
                  <option value="PROJECT_MANAGER">Project Manager</option>
                </select>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowInviteModal(false)} className="btn btn-secondary">
                  Close
                </button>
                <button type="submit" className="btn btn-primary" disabled={inviteLoading}>
                  {inviteLoading ? 'Adding...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
