import React, { useState, useEffect, useCallback, memo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout, Calendar, Sparkles, Plus, ArrowLeft, CheckSquare, MessageSquare, User, Hash, AlertCircle, Loader } from 'lucide-react';
import api from '../services/api';
import { BoardAction } from '../constants/boardActions';
import Navbar from '../components/Navbar';
import SprintManager from '../components/SprintManager';
import AIAssistant from '../components/AIAssistant';
import TaskModal from '../components/TaskModal';
import CreateTaskModal from '../components/CreateTaskModal';

// Memoized so selecting a task doesn't re-render sibling cards.
const TaskCard = memo(({ task, onOpen }) => (
  <div className="task-card" onClick={() => onOpen(task)}>
    <div className="flex items-center justify-between mb-2.5">
      <span className={`badge badge-priority-${task.priority.toLowerCase()}`}>
        {task.priority}
      </span>
      <span className="text-muted text-xs flex items-center gap-0.5" title="Position index">
        <Hash size={11} />
        <span>{task.position}</span>
      </span>
    </div>

    <h4 style={{ fontSize: '0.95rem', marginBottom: '0.85rem', color: '#0F172A', lineHeight: 1.4, fontWeight: 600 }}>
      {task.title}
    </h4>

    <div className="flex items-center justify-between text-secondary" style={{ fontSize: '0.8rem', borderTop: '1px solid #F1F5F9', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
      <div className="flex items-center gap-1.5" title="Assignee">
        <User size={13} className="text-muted" />
        <span style={{ color: '#334155', fontWeight: 500 }}>{task.assignee?.name || 'Unassigned'}</span>
      </div>
      <div className="flex items-center gap-3 text-muted">
        <span className="flex items-center gap-1" title="Subtasks">
          <CheckSquare size={13} />
          <span>{task._count?.subtasks || 0}</span>
        </span>
        <span className="flex items-center gap-1" title="Comments">
          <MessageSquare size={13} />
          <span>{task._count?.comments || 0}</span>
        </span>
      </div>
    </div>
  </div>
));

// Memoized so board changes don't re-render every column.
const BoardColumn = memo(({ col, onOpenTask }) => {
  const taskCount = col.tasks?.length || 0;
  return (
    <div className="board-column">
      <div className="column-header">
        <span style={{ color: '#0F172A', fontWeight: 600 }}>{col.name}</span>
        <span className="badge" style={{ backgroundColor: '#FFFFFF', color: '#475569', border: '1px solid #E2E8F0', padding: '0.15rem 0.55rem' }}>
          {taskCount}
        </span>
      </div>

      <div className="column-tasks">
        {col.tasks && col.tasks.length > 0 ? (
          col.tasks.map((task) => (
            <TaskCard key={task.id} task={task} onOpen={onOpenTask} />
          ))
        ) : (
          <div className="text-center text-secondary" style={{ padding: '3rem 1rem', fontSize: '0.85rem', backgroundColor: 'rgba(255,255,255,0.4)', borderRadius: '8px', border: '1px dashed #CBD5E1' }}>
            No tasks in {col.name.toLowerCase()}
          </div>
        )}
      </div>
    </div>
  );
});

// Main ProjectView
function ProjectView() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [columns, setColumns] = useState([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [activeTab, setActiveTab] = useState('board');
  const [selectedTask, setSelectedTask] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const fetchProjectData = async (isInitial = false) => {
    if (isInitial) setInitialLoading(true);
    else setRefreshing(true);
    try {
      const [resP, resB] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/projects/${projectId}/board`),
      ]);
      if (resP.success) {
        setProject(resP.data);
      }
      if (resB.success && resB.data) {
        setColumns(resB.data.columns || []);
      }
    } catch (err) {
      setError('Failed to load project');
    } finally {
      setInitialLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProjectData(true);
  }, [projectId]);

  // Stable callback so memoized children don't re-render.
  const handleOpenTask = useCallback((task) => {
    setSelectedTask(task);
  }, []);

  const handleCloseTask = useCallback(() => {
    setSelectedTask(null);
  }, []);

  // Board mutation dispatcher
  const byPosition = (a, b) => a.position - b.position;

  const handleBoardAction = useCallback((action, payload) => {
    switch (action) {
      case BoardAction.TASK_CREATED: return handleTaskCreated(payload);
      case BoardAction.TASK_UPDATED: return handleTaskUpdated(payload);
      case BoardAction.TASK_MOVED: return handleTaskMoved(payload);
      case BoardAction.TASK_DELETED: return handleTaskDeleted(payload);
      case BoardAction.TASKS_BULK_CREATED: return handleBulkCreated(payload);
      case BoardAction.PRIORITY_UPDATED: return handlePriorityUpdated(payload);
      case BoardAction.PROJECT_UPDATED: return handleProjectUpdated();
      default: console.warn('Unknown board action', action);
    }
  }, []);

  const handleTaskCreated = (task) => {
    setColumns(prev => prev.map(col =>
      col.id === task.columnId
        ? { ...col, tasks: [...(col.tasks || []), task].sort(byPosition) }
        : col
    ));
  };

  const handleTaskUpdated = (task) => {
    setColumns(prev => prev.map(col => ({
      ...col,
      tasks: (col.tasks || []).map(t => t.id === task.id ? task : t),
    })));
  };

  const handleTaskMoved = (moved) => {
    setColumns(prev => {
      const without = prev.map(col => ({
        ...col,
        tasks: (col.tasks || []).filter(t => t.id !== moved.id),
      }));
      return without.map(col =>
        col.id === moved.columnId
          ? { ...col, tasks: [...(col.tasks || []), moved].sort(byPosition) }
          : col
      );
    });
  };

  const handleTaskDeleted = ({ taskId }) => {
    setColumns(prev => prev.map(col => ({
      ...col,
      tasks: (col.tasks || []).filter(t => t.id !== taskId),
    })));
  };

  const handleBulkCreated = ({ tasks }) => {
    const byColumn = {};
    for (const t of tasks) (byColumn[t.columnId] = byColumn[t.columnId] || []).push(t);
    setColumns(prev => prev.map(col =>
      byColumn[col.id]
        ? { ...col, tasks: [...(col.tasks || []), ...byColumn[col.id]].sort(byPosition) }
        : col
    ));
  };

  const handlePriorityUpdated = ({ recommendations }) => {
    const map = Object.fromEntries(recommendations.map(r => [r.taskId, r.recommendedPriority]));
    setColumns(prev => prev.map(col => ({
      ...col,
      tasks: (col.tasks || []).map(t => map[t.id] ? { ...t, priority: map[t.id] } : t),
    })));
  };

  const handleProjectUpdated = async () => {
    const res = await api.get(`/projects/${projectId}`);
    if (res.success) setProject(res.data);
  };

  const handleBriefSaved = useCallback((brief) => {
    setProject((prev) => (prev ? { ...prev, brief } : prev));
  }, []);

  // Named callbacks for child components
  const onTaskCreated = useCallback((task) => handleBoardAction(BoardAction.TASK_CREATED, task), [handleBoardAction]);
  const onTaskUpdated = useCallback((task) => handleBoardAction(BoardAction.TASK_UPDATED, task), [handleBoardAction]);
  const onTaskMoved = useCallback((task) => handleBoardAction(BoardAction.TASK_MOVED, task), [handleBoardAction]);
  const onTaskDeleted = useCallback((taskId) => handleBoardAction(BoardAction.TASK_DELETED, { taskId }), [handleBoardAction]);
  const onTasksCreated = useCallback((tasks) => handleBoardAction(BoardAction.TASKS_BULK_CREATED, { tasks }), [handleBoardAction]);
  const onPrioritiesUpdated = useCallback((recs) => handleBoardAction(BoardAction.PRIORITY_UPDATED, { recommendations: recs }), [handleBoardAction]);
  const onProjectUpdated = useCallback(() => handleBoardAction(BoardAction.PROJECT_UPDATED), [handleBoardAction]);

  const onSprintChanged = useCallback((reason) => {
    if (reason === 'COMPLETED') fetchProjectData();
  }, []);

  if (initialLoading) {
    return (
      <div className="app-container">
        <Navbar />
        <div className="main-content text-secondary" style={{ padding: '4rem 0', textAlign: 'center' }}>Loading project...</div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="app-container">
        <Navbar />
        <div className="main-content">
          <div className="flex items-center gap-2 mb-4" style={{ padding: '1rem', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '10px', border: '1px solid #FECACA' }}>
            <AlertCircle size={18} />
            <span>{error || 'Project not found'}</span>
          </div>
          <button onClick={() => navigate('/')} className="btn btn-secondary flex items-center gap-2">
            <ArrowLeft size={16} />
            <span>Back to Projects</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar />
      <div className="main-content" style={{ maxWidth: '1440px', padding: '2.5rem 2.5rem' }}>

        {/* Header */}
        <div className="flex items-center justify-between mb-6" style={{ paddingBottom: '1.5rem', borderBottom: '1px solid #E2E8F0' }}>
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className={`badge ${project.workflowType === 'SCRUM' ? 'badge-scrum' : 'badge-kanban'}`}>
                <Layout size={12} />
                <span>{project.workflowType}</span>
              </span>
              <span className="badge badge-domain">
                {project.projectType}
              </span>
            </div>
            <h1 style={{ marginBottom: '0.2rem', color: '#0F172A' }}>{project.name}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setShowCreateModal(true)} className="btn btn-primary flex items-center gap-1.5" style={{ padding: '0.65rem 1.15rem' }}>
              <Plus size={16} />
              <span>New Task</span>
            </button>
            <button onClick={() => navigate('/')} className="btn btn-secondary flex items-center gap-1.5" style={{ padding: '0.65rem 1rem' }}>
              <ArrowLeft size={16} />
              <span>Projects</span>
            </button>
          </div>
        </div>

        {project.description && (
          <div className="mb-6" style={{ padding: '1.15rem 1.5rem', backgroundColor: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', fontSize: '0.925rem', whiteSpace: 'pre-wrap', color: '#475569', lineHeight: 1.5, boxShadow: '0 1px 3px rgba(0,0,0,.04)' }}>
            <strong style={{ color: '#0F172A', marginRight: '0.5rem', fontWeight: 600 }}>Description:</strong>
            <span>{project.description}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="tabs">
          <button
            onClick={() => setActiveTab('board')}
            className={`tab-btn ${activeTab === 'board' ? 'active' : ''}`}
          >
            <Layout size={16} />
            <span>{project.workflowType === 'SCRUM' ? 'Sprint Board' : 'Kanban Board'}</span>
          </button>
          {project.workflowType === 'SCRUM' && (
            <button
              onClick={() => setActiveTab('sprints')}
              className={`tab-btn ${activeTab === 'sprints' ? 'active' : ''}`}
            >
              <Calendar size={16} />
              <span>Sprint Management</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('ai')}
            className={`tab-btn ${activeTab === 'ai' ? 'active' : ''}`}
          >
            <Sparkles size={16} />
            <span>AI Assistant</span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'board' && (
          <div className="board-container">
            {columns.map((col) => (
              <BoardColumn key={col.id} col={col} onOpenTask={handleOpenTask} />
            ))}
          </div>
        )}

        {activeTab === 'sprints' && project.workflowType === 'SCRUM' && (
          <SprintManager
            projectId={projectId}
            onSprintChange={onSprintChanged}
          />
        )}

        {activeTab === 'ai' && (
          <AIAssistant
            projectId={projectId}
            columns={columns}
            projectBrief={project.brief}
            projectType={project.projectType}
            onBriefSaved={handleBriefSaved}
            onTasksCreated={onTasksCreated}
            onPrioritiesUpdated={onPrioritiesUpdated}
            onProjectUpdated={onProjectUpdated}
          />
        )}
        {refreshing && (
          <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            background: 'rgba(255,255,255,0.5)',
            backdropFilter: 'blur(2px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '1rem 1.5rem',
              background: '#FFFFFF',
              borderRadius: '12px',
              boxShadow: '0 4px 16px rgba(0,0,0,0.12)',
              color: '#0F172A',
              fontWeight: 500,
              fontSize: '0.95rem',
            }}>
              <Loader size={20} className="animate-spin" />
              <span>Syncing...</span>
            </div>
          </div>
        )}
      </div>

      {/* Task Details Modal */}
      {selectedTask && (
        <TaskModal
          projectId={projectId}
          task={selectedTask}
          columns={columns}
          members={project.members || []}
          onClose={handleCloseTask}
          onUpdated={onTaskUpdated}
          onMoved={onTaskMoved}
          onDeleted={onTaskDeleted}
        />
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <CreateTaskModal
          projectId={projectId}
          workflowType={project.workflowType}
          members={project.members || []}
          onClose={() => setShowCreateModal(false)}
          onCreated={onTaskCreated}
        />
      )}
    </div>
  );
}

export default ProjectView;
