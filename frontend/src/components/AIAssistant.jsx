import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Sparkles, Bot, CheckCircle2, XCircle, Zap, FileText, Layers, ListTodo, BarChart2, User, Clock, AlertCircle, CheckSquare } from 'lucide-react';
import api from '../services/api';

const AI_WORKFLOWS = [
  {
    id: 'REQUIREMENTS',
    title: 'Requirements',
    description: 'Generate functional and non-functional requirements.',
    icon: FileText,
  },
  {
    id: 'SCOPE',
    title: 'Scope Definition',
    description: 'Define what is in and out of scope.',
    icon: Layers,
  },
  {
    id: 'TASK_BREAKDOWN',
    title: 'Task Breakdown',
    description: 'Break goals down into actionable tasks.',
    icon: ListTodo,
  },
  {
    id: 'PRIORITY',
    title: 'Priority Recommendation',
    description: 'Suggest priorities for backlog items.',
    icon: BarChart2,
  },
];

const BRIEF_CONTEXTS = ['COLLEGE', 'HACKATHON', 'OTHER'];
const VALID_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

function priorityBadgeClass(priority) {
  const value = String(priority || '').toUpperCase();
  return VALID_PRIORITIES.includes(value)
    ? `badge badge-priority-${value.toLowerCase()}`
    : 'badge badge-domain';
}

function renderRequirements(parsed) {
  const summary = typeof parsed.summary === 'string' ? parsed.summary : '';
  const sections = [
    ['Functional requirements', parsed.functionalRequirements],
    ['Non-functional requirements', parsed.nonFunctionalRequirements],
    ['Assumptions', parsed.assumptions],
  ];

  return (
    <div>
      {summary && (
        <div style={{ padding: '0.85rem 1rem', backgroundColor: '#F0FDFA', borderRadius: '8px', border: '1px solid #CCFBF1', marginBottom: '1rem', fontSize: '0.875rem', color: '#0F766E', lineHeight: 1.5, overflowWrap: 'anywhere' }}>
          <strong>AI Summary:</strong> {summary}
        </div>
      )}
      {sections.map(([heading, items]) => (
        Array.isArray(items) && items.length > 0 ? (
          <div key={heading} style={{ marginBottom: '0.85rem' }}>
            <div className="text-xs font-semibold uppercase tracking-wider text-secondary" style={{ marginBottom: '0.35rem' }}>{heading}</div>
            <ul style={{ paddingLeft: '1.15rem', margin: 0, color: '#334155', fontSize: '0.875rem', lineHeight: 1.55 }}>
              {items.map((item, i) => (
                <li key={i} style={{ overflowWrap: 'anywhere' }}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
              ))}
            </ul>
          </div>
        ) : null
      ))}
    </div>
  );
}

function renderScope(parsed) {
  const summary = typeof parsed.summary === 'string' ? parsed.summary : '';
  const bulletSections = [
    ['In scope', parsed.inScope],
    ['Out of scope', parsed.outOfScope],
  ];
  const milestones = parsed.recommendedMilestones;

  return (
    <div>
      {summary && (
        <div style={{ padding: '0.85rem 1rem', backgroundColor: '#F0FDFA', borderRadius: '8px', border: '1px solid #CCFBF1', marginBottom: '1rem', fontSize: '0.875rem', color: '#0F766E', lineHeight: 1.5, overflowWrap: 'anywhere' }}>
          <strong>AI Summary:</strong> {summary}
        </div>
      )}
      {bulletSections.map(([heading, items]) => (
        Array.isArray(items) && items.length > 0 ? (
          <div key={heading} style={{ marginBottom: '0.85rem' }}>
            <div className="text-xs font-semibold uppercase tracking-wider text-secondary" style={{ marginBottom: '0.35rem' }}>{heading}</div>
            <ul style={{ paddingLeft: '1.15rem', margin: 0, color: '#334155', fontSize: '0.875rem', lineHeight: 1.55 }}>
              {items.map((item, i) => (
                <li key={i} style={{ overflowWrap: 'anywhere' }}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
              ))}
            </ul>
          </div>
        ) : null
      ))}
      {Array.isArray(milestones) && milestones.length > 0 && (
        <div style={{ marginBottom: '0.85rem' }}>
          <div className="text-xs font-semibold uppercase tracking-wider text-secondary" style={{ marginBottom: '0.35rem' }}>Milestones</div>
          <ol style={{ paddingLeft: '1.15rem', margin: 0, color: '#334155', fontSize: '0.875rem', lineHeight: 1.55 }}>
            {milestones.map((item, i) => (
              <li key={i} style={{ overflowWrap: 'anywhere' }}>{typeof item === 'string' ? item : JSON.stringify(item)}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function renderPriority(parsed, taskIndex, status) {
  const summary = typeof parsed.summary === 'string' ? parsed.summary : '';
  const showComparison = status === 'PENDING' || status === 'APPROVED';

  return (
    <div>
      {summary && (
        <div style={{ padding: '0.85rem 1rem', backgroundColor: '#F0FDFA', borderRadius: '8px', border: '1px solid #CCFBF1', marginBottom: '1rem', fontSize: '0.875rem', color: '#0F766E', lineHeight: 1.5, overflowWrap: 'anywhere' }}>
          <strong>AI Summary:</strong> {summary}
        </div>
      )}
      {parsed.recommendations.length === 0 && (
        <div className="text-muted text-sm">No recommendations.</div>
      )}
      {parsed.recommendations.map((rec, idx) => {
        const task = taskIndex.get(rec.taskId);
        const currentPriority = task?.priority;
        const noChange = showComparison && task && rec.recommendedPriority === currentPriority;

        return (
          <div key={rec.taskId || idx} style={{ padding: '0.85rem 1rem', borderRadius: '10px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF', marginBottom: '0.75rem' }}>
            {task ? (
              <>
                <div className="flex items-center justify-between gap-3" style={{ marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#0F172A', overflowWrap: 'anywhere', minWidth: 0 }}>
                    {task.title || 'Untitled task'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {showComparison ? (
                      <>
                        <span className={priorityBadgeClass(currentPriority)}>{currentPriority}</span>
                        <span className="text-muted text-xs">→</span>
                        <span className={priorityBadgeClass(rec.recommendedPriority)}>{rec.recommendedPriority}</span>
                        {noChange && <span className="text-muted text-xs">no change</span>}
                      </>
                    ) : (
                      <span className={priorityBadgeClass(rec.recommendedPriority)}>{rec.recommendedPriority}</span>
                    )}
                  </div>
                </div>
                {rec.reason && (
                  <div className="text-secondary text-xs" style={{ lineHeight: 1.5, overflowWrap: 'anywhere' }}>{rec.reason}</div>
                )}
              </>
            ) : (
              <div className="text-muted text-sm">Task no longer exists</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function briefToForm(brief, projectType) {
  const saved = brief || {};
  const context = BRIEF_CONTEXTS.includes(saved.context)
    ? saved.context
    : (BRIEF_CONTEXTS.includes(projectType) ? projectType : '');

  return {
    problem: saved.problem || '',
    context,
    timeAndTeam: saved.timeAndTeam || '',
    mustHaves: saved.mustHaves || '',
    niceToHaves: saved.niceToHaves || '',
    platform: saved.platform || '',
  };
}

function validateBrief(values) {
  const errors = {};

  const problem = values.problem.trim();
  if (!problem) errors.problem = 'Please describe the problem.';
  else if (problem.length < 10) errors.problem = 'Use at least 10 characters.';
  else if (problem.length > 1000) errors.problem = 'Use 1000 characters or less.';

  if (!BRIEF_CONTEXTS.includes(values.context)) errors.context = 'Please choose a project type.';

  const timeAndTeam = values.timeAndTeam.trim();
  if (!timeAndTeam) errors.timeAndTeam = 'Time and team is required.';
  else if (timeAndTeam.length < 3) errors.timeAndTeam = 'Use at least 3 characters.';
  else if (timeAndTeam.length > 300) errors.timeAndTeam = 'Use 300 characters or less.';

  const mustHaves = values.mustHaves.trim();
  if (!mustHaves) errors.mustHaves = 'Must-have features are required.';
  else if (mustHaves.length < 3) errors.mustHaves = 'Use at least 3 characters.';
  else if (mustHaves.length > 1000) errors.mustHaves = 'Use 1000 characters or less.';

  if (values.niceToHaves.trim().length > 1000) errors.niceToHaves = 'Use 1000 characters or less.';
  if (values.platform.trim().length > 500) errors.platform = 'Use 500 characters or less.';

  return errors;
}

function buildBriefPayload(values) {
  const payload = {
    problem: values.problem.trim(),
    context: values.context,
    timeAndTeam: values.timeAndTeam.trim(),
    mustHaves: values.mustHaves.trim(),
  };

  const niceToHaves = values.niceToHaves.trim();
  if (niceToHaves) payload.niceToHaves = niceToHaves;

  const platform = values.platform.trim();
  if (platform) payload.platform = platform;

  return payload;
}

function AIAssistant({ projectId, columns = [], projectBrief, projectType, onBriefSaved, onTasksCreated, onPrioritiesUpdated, onProjectUpdated }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [type, setType] = useState('TASK_BREAKDOWN');
  const [promptInput, setPromptInput] = useState('');
  const [genLoading, setGenLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [editedTasks, setEditedTasks] = useState({});
  const [openRaw, setOpenRaw] = useState({});

  const [brief, setBrief] = useState(() => briefToForm(projectBrief, projectType));
  const [briefErrors, setBriefErrors] = useState({});
  const [savedBrief, setSavedBrief] = useState(projectBrief || null);
  const [briefExpanded, setBriefExpanded] = useState(!projectBrief);

  const showBriefForm = type === 'REQUIREMENTS' || type === 'SCOPE';
  const savedProblem = savedBrief && typeof savedBrief.problem === 'string' ? savedBrief.problem.trim() : '';
  const briefSummary = savedProblem.length > 80 ? `${savedProblem.slice(0, 80)}...` : savedProblem;

  const targetColumn = useMemo(() => {
    const backlog = columns.find(c => c.mappedStatus === 'BACKLOG');
    const todo = columns.find(c => c.mappedStatus === 'TODO');
    return backlog || todo || null;
  }, [columns]);

  const taskIndex = useMemo(() => {
    const map = new Map();
    for (const col of columns) {
      for (const task of col.tasks || []) map.set(task.id, task);
    }
    return map;
  }, [columns]);

  const toggleRaw = (id) => {
    setOpenRaw((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const fetchSuggestions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/projects/${projectId}/ai/suggestions`);
      if (res.success) {
        setSuggestions(res.data || []);
      }
    } catch (err) {
      setError('Failed to load AI suggestions');
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchSuggestions();
  }, [fetchSuggestions]);

  useEffect(() => {
    const next = {};
    for (const sug of suggestions) {
      if (sug.type !== 'TASK_BREAKDOWN') continue;
      if (editedTasks[sug.id]) continue;
      try {
        const parsed = JSON.parse(sug.response);
        if (Array.isArray(parsed.tasks)) {
          next[sug.id] = parsed.tasks.map((t) => ({
            selected: true,
            title: t.title || '',
            description: t.description || '',
            priority: t.priority || 'MEDIUM',
          }));
        }
      } catch (e) {}
    }
    if (Object.keys(next).length > 0) {
      setEditedTasks((prev) => ({ ...prev, ...next }));
    }
  }, [suggestions]);

  const updateBriefField = (field, value) => {
    setBrief((prev) => ({ ...prev, [field]: value }));
    setBriefErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');

    const needsBrief = type === 'REQUIREMENTS' || type === 'SCOPE';
    let submittedBrief = null;

    if (needsBrief) {
      const errors = validateBrief(brief);
      if (Object.keys(errors).length > 0) {
        setBriefErrors(errors);
        setBriefExpanded(true);
        return;
      }
      setBriefErrors({});
      submittedBrief = buildBriefPayload(brief);
    }

    setGenLoading(true);
    try {
      const payload = { type, promptInput: promptInput.trim() };
      if (submittedBrief) payload.brief = submittedBrief;

      await api.post(`/projects/${projectId}/ai/generate`, payload);
      setPromptInput('');
      if (submittedBrief) {
        setSavedBrief(submittedBrief);
        setBriefExpanded(false);
        if (onBriefSaved) onBriefSaved(submittedBrief);
      }
      fetchSuggestions();
    } catch (err) {
      if (needsBrief) setBriefExpanded(true);
      setError(err.response?.data?.error || 'Failed to generate suggestion');
    } finally {
      setGenLoading(false);
    }
  };

  const handleReview = async (id, status) => {
    setActionLoadingId(id);
    try {
      await api.patch(`/projects/${projectId}/ai/suggestions/${id}/review`, { status });
      fetchSuggestions();
    } catch (err) {
      alert(err.response?.data?.error || `Failed to mark suggestion as ${status}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleApply = async (id, type) => {
    setActionLoadingId(id);
    try {
      const res = await api.post(`/projects/${projectId}/ai/suggestions/${id}/apply`);
      fetchSuggestions();
      if (type === 'PRIORITY' && onPrioritiesUpdated) {
        onPrioritiesUpdated(res.data.details?.recommendations || []);
      } else if (onProjectUpdated) {
        onProjectUpdated();
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to apply suggestion');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleTaskBreakdownApply = async (sugId) => {
    const tasks = editedTasks[sugId];
    if (!tasks || tasks.filter((t) => t.selected).length === 0) return;

    setActionLoadingId(sugId);
    setError('');
    try {
      const payload = {
        tasks: tasks.filter((t) => t.selected).map((t) => ({
          title: t.title,
          description: t.description,
          priority: t.priority,
        })),
      };
      const res = await api.post(`/projects/${projectId}/ai/suggestions/${sugId}/apply`, payload);
      if (onTasksCreated) onTasksCreated(res.data.tasks || []);
      fetchSuggestions();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to apply task breakdown');
      alert(err.response?.data?.error || 'Failed to apply task breakdown');
    } finally {
      setActionLoadingId(null);
    }
  };

  const updateTaskField = (sugId, taskIndex, field, value) => {
    setEditedTasks((prev) => {
      const tasks = prev[sugId];
      if (!tasks) return prev;
      const updated = tasks.map((t, i) => (i === taskIndex ? { ...t, [field]: value } : t));
      return { ...prev, [sugId]: updated };
    });
  };

  return (
    <div>
      <div
        className="card mb-6"
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #CCFBF1',
          borderRadius: '16px',
          padding: '2rem',
          boxShadow: '0 4px 12px rgba(20, 184, 166, 0.05)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div style={{ position: 'absolute', top: 0, right: 0, width: '240px', height: '100%', background: 'radial-gradient(circle at top right, #CCFBF1 0%, transparent 70%)', opacity: 0.6, pointerEvents: 'none' }} />
        
        <div className="flex items-center justify-between mb-3" style={{ position: 'relative', zIndex: 1 }}>
          <div className="flex items-center gap-2.5">
            <div style={{ width: '40px', height: '40px', backgroundColor: '#14B8A6', color: '#FFFFFF', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(20, 184, 166, 0.3)' }}>
              <Sparkles size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', color: '#0F172A', marginBottom: '0.1rem' }}>AI Assistant</h2>
              <span className="text-secondary text-xs">Powered by Google Gemini</span>
            </div>
          </div>
          <span className="badge" style={{ backgroundColor: '#F0FDFA', color: '#0F766E', border: '1px solid #CCFBF1', fontWeight: 600, padding: '0.35rem 0.75rem' }}>
            <Bot size={14} />
            <span>gemini-2.5-flash</span>
          </span>
        </div>
        
        <p className="text-secondary text-sm mb-6" style={{ maxWidth: '680px', position: 'relative', zIndex: 1, lineHeight: 1.6 }}>
          Choose a workflow below. A Project Manager must approve a suggestion before it can be applied to the project.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.5rem', position: 'relative', zIndex: 1 }}>
          {AI_WORKFLOWS.map((wf) => {
            const IconComponent = wf.icon;
            const isSelected = type === wf.id;
            return (
              <div
                key={wf.id}
                onClick={() => setType(wf.id)}
                style={{
                  padding: '1.15rem',
                  borderRadius: '12px',
                  border: isSelected ? '2px solid #14B8A6' : '1px solid #E2E8F0',
                  backgroundColor: isSelected ? '#F0FDFA' : '#FFFFFF',
                  cursor: 'pointer',
                  transition: 'all 0.18s ease',
                  boxShadow: isSelected ? '0 4px 12px rgba(20, 184, 166, 0.1)' : '0 1px 2px rgba(0,0,0,0.04)'
                }}
                className="card-hover flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-2">
                  <div style={{ width: '32px', height: '32px', backgroundColor: isSelected ? '#14B8A6' : '#F1F5F9', color: isSelected ? '#FFFFFF' : '#64748B', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <IconComponent size={16} />
                  </div>
                  {isSelected && <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#14B8A6' }} />}
                </div>
                <div>
                  <h4 style={{ fontSize: '0.925rem', color: isSelected ? '#0F766E' : '#0F172A', fontWeight: 600, marginBottom: '0.25rem' }}>{wf.title}</h4>
                  <p className="text-muted text-xs" style={{ lineHeight: 1.4 }}>{wf.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        <form onSubmit={handleGenerate} style={{ position: 'relative', zIndex: 1 }}>
          {showBriefForm && (
            <div className="mb-6">
              {savedBrief && !briefExpanded ? (
                <div
                  className="flex items-center justify-between gap-3"
                  style={{ padding: '0.85rem 1rem', backgroundColor: '#F0FDFA', borderRadius: '10px', border: '1px solid #CCFBF1' }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div className="text-sm flex items-center gap-1.5" style={{ color: '#0F766E', fontWeight: 600 }}>
                      <FileText size={14} />
                      <span>Project brief saved</span>
                    </div>
                    <div className="text-xs text-secondary" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {briefSummary}
                    </div>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setBriefExpanded(true)}>
                    Edit brief
                  </button>
                </div>
              ) : (
                <div>
                  <div className="form-group">
                    <label className="form-label">What problem are you solving, and for whom?</label>
                    <textarea
                      className="form-textarea"
                      value={brief.problem}
                      onChange={(e) => updateBriefField('problem', e.target.value)}
                      placeholder="e.g. College students lose track of group project tasks and deadlines."
                    />
                    {briefErrors.problem && <span className="text-xs" style={{ color: '#DC2626' }}>{briefErrors.problem}</span>}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    <div className="form-group">
                      <label className="form-label">Project type</label>
                      <select
                        className="form-select"
                        value={brief.context}
                        onChange={(e) => updateBriefField('context', e.target.value)}
                      >
                        <option value="">Select...</option>
                        <option value="HACKATHON">Hackathon</option>
                        <option value="COLLEGE">College project</option>
                        <option value="OTHER">Other</option>
                      </select>
                      {briefErrors.context && <span className="text-xs" style={{ color: '#DC2626' }}>{briefErrors.context}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Time and team</label>
                      <input
                        type="text"
                        className="form-input"
                        value={brief.timeAndTeam}
                        onChange={(e) => updateBriefField('timeAndTeam', e.target.value)}
                        placeholder="e.g. 36 hours, 4 people"
                      />
                      {briefErrors.timeAndTeam && <span className="text-xs" style={{ color: '#DC2626' }}>{briefErrors.timeAndTeam}</span>}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Must-have features for V1</label>
                    <textarea
                      className="form-textarea"
                      value={brief.mustHaves}
                      onChange={(e) => updateBriefField('mustHaves', e.target.value)}
                      placeholder="e.g. Task board, login, deadlines"
                    />
                    {briefErrors.mustHaves && <span className="text-xs" style={{ color: '#DC2626' }}>{briefErrors.mustHaves}</span>}
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
                    <div className="form-group">
                      <label className="form-label">Nice-to-have / later (optional)</label>
                      <textarea
                        className="form-textarea"
                        value={brief.niceToHaves}
                        onChange={(e) => updateBriefField('niceToHaves', e.target.value)}
                      />
                      {briefErrors.niceToHaves && <span className="text-xs" style={{ color: '#DC2626' }}>{briefErrors.niceToHaves}</span>}
                    </div>
                    <div className="form-group">
                      <label className="form-label">Platform and constraints (optional)</label>
                      <input
                        type="text"
                        className="form-input"
                        value={brief.platform}
                        onChange={(e) => updateBriefField('platform', e.target.value)}
                        placeholder="e.g. Web app, React + Node"
                      />
                      {briefErrors.platform && <span className="text-xs" style={{ color: '#DC2626' }}>{briefErrors.platform}</span>}
                    </div>
                  </div>

                  {savedBrief && (
                    <div className="flex justify-end">
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setBriefExpanded(false)}>
                        Hide brief
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 items-center">
            <div style={{ flex: 1 }}>
              <input
                type="text"
                className="form-input"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Extra notes (optional)..."
                style={{ backgroundColor: '#FFFFFF', padding: '0.75rem 1rem' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem 1.5rem', fontWeight: 600 }} disabled={genLoading}>
              <Sparkles size={16} />
              <span>{genLoading ? 'Analyzing & Generating...' : 'Generate Suggestion'}</span>
            </button>
          </div>
        </form>
      </div>

      {error && (
        <div className="flex items-center gap-2 mb-6" style={{ padding: '1rem', backgroundColor: '#FEE2E2', color: '#DC2626', borderRadius: '10px', border: '1px solid #FECACA' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="flex items-center justify-between mb-4">
        <h3 style={{ fontSize: '1.25rem', color: '#0F172A' }}>Suggestions</h3>
        <span className="text-secondary text-sm">{suggestions.length} {suggestions.length === 1 ? 'record' : 'records'}</span>
      </div>

      {loading ? (
        <div className="text-secondary" style={{ padding: '3rem 0', textAlign: 'center' }}>Loading suggestions...</div>
      ) : suggestions.length === 0 ? (
        <div className="card text-center" style={{ padding: '3.5rem 2rem', borderStyle: 'dashed', borderColor: '#CBD5E1' }}>
          <div style={{ width: '48px', height: '48px', backgroundColor: '#F1F5F9', color: '#64748B', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <Bot size={24} />
          </div>
          <h4 style={{ marginBottom: '0.35rem', color: '#0F172A' }}>No suggestions generated yet</h4>
          <p className="text-secondary text-sm">Pick a workflow above and click Generate.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {suggestions.map((sug) => {
            let parsedResponse = {};
            try {
              parsedResponse = JSON.parse(sug.response);
            } catch (e) {
              parsedResponse = { raw: sug.response };
            }

            const isPending = sug.status === 'PENDING';
            const isApproved = sug.status === 'APPROVED';
            const isRejected = sug.status === 'REJECTED';
            const isApplied = sug.status === 'APPLIED';
            const isTaskBreakdown = sug.type === 'TASK_BREAKDOWN';
            const isRequirementsOrScope = sug.type === 'REQUIREMENTS' || sug.type === 'SCOPE';
            const approvedMessage = isRequirementsOrScope
              ? 'Approved. Click Apply to use it when suggesting tasks and priorities.'
              : 'Approved! Click Apply to add this to the project.';
            const appliedMessage = isRequirementsOrScope
              ? 'Applied. Used as context for task and priority suggestions.'
              : 'Applied.';
            const applyButtonLabel = isRequirementsOrScope ? 'Apply' : 'Apply to Project';
            const currentTasks = editedTasks[sug.id];
            const selectedCount = currentTasks ? currentTasks.filter((t) => t.selected).length : 0;

            const isPlainObject = parsedResponse && typeof parsedResponse === 'object' && !Array.isArray(parsedResponse);
            const isRequirements = sug.type === 'REQUIREMENTS' && isPlainObject && (
              Array.isArray(parsedResponse.functionalRequirements) ||
              Array.isArray(parsedResponse.nonFunctionalRequirements) ||
              Array.isArray(parsedResponse.assumptions)
            );
            const isScope = sug.type === 'SCOPE' && isPlainObject && (
              Array.isArray(parsedResponse.inScope) ||
              Array.isArray(parsedResponse.outOfScope) ||
              Array.isArray(parsedResponse.recommendedMilestones)
            );
            const isPriority = sug.type === 'PRIORITY' && isPlainObject && Array.isArray(parsedResponse.recommendations);
            const showReadable = isRequirements || isScope || isPriority;

            return (
              <div key={sug.id} className="card" style={{ padding: '1.75rem', borderRadius: '12px', border: '1px solid #E2E8F0', backgroundColor: '#FFFFFF' }}>
                <div className="flex items-center justify-between mb-4" style={{ borderBottom: '1px solid #F1F5F9', paddingBottom: '1rem' }}>
                  <div className="flex items-center gap-2.5">
                    <span className="badge" style={{ backgroundColor: '#F0FDFA', color: '#0F766E', border: '1px solid #CCFBF1', fontWeight: 600 }}>
                      {sug.type}
                    </span>
                    <span className={`badge ${isApproved ? 'badge-approved' : isRejected ? 'badge-rejected' : isApplied ? 'badge-domain' : 'badge-pending'}`} style={{ fontWeight: 600 }}>
                      {isApproved && <CheckCircle2 size={13} />}
                      {isRejected && <XCircle size={13} />}
                      {isApplied && <CheckCircle2 size={13} />}
                      {isPending && <Clock size={13} />}
                      <span>{sug.status}</span>
                    </span>
                    <span className="text-muted text-xs flex items-center gap-1" style={{ backgroundColor: '#F8FAFC', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid #E2E8F0' }}>
                      <Bot size={12} />
                      <span>{sug.model || 'gemini-2.5-flash'}</span>
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2 text-secondary text-xs">
                    <User size={13} className="text-muted" />
                    <span>Created by <strong style={{ color: '#334155' }}>{sug.createdBy?.name || 'User'}</strong></span>
                    <span>•</span>
                    <Clock size={13} className="text-muted" />
                    <span>{new Date(sug.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                </div>

                {isTaskBreakdown && Array.isArray(parsedResponse?.tasks) ? (
                  <div style={{ margin: '1.25rem 0' }}>
                    {parsedResponse.summary && (
                      <div style={{ padding: '0.85rem 1rem', backgroundColor: '#F0FDFA', borderRadius: '8px', border: '1px solid #CCFBF1', marginBottom: '1rem', fontSize: '0.875rem', color: '#0F766E', lineHeight: 1.5 }}>
                        <strong>AI Summary:</strong> {parsedResponse.summary}
                      </div>
                    )}

                    <div className="flex flex-col gap-3">
                      {currentTasks && currentTasks.map((task, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '1rem',
                            borderRadius: '10px',
                            border: task.selected ? '1px solid #CBD5E1' : '1px dashed #E2E8F0',
                            backgroundColor: task.selected ? '#FFFFFF' : '#F8FAFC',
                            opacity: task.selected ? 1 : 0.6,
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="checkbox"
                              checked={task.selected}
                              onChange={() => updateTaskField(sug.id, idx, 'selected', !task.selected)}
                              style={{ width: '18px', height: '18px', accentColor: '#14B8A6', cursor: 'pointer', marginTop: '0.25rem', flexShrink: 0 }}
                            />
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                              <div className="flex items-center gap-2">
                                <select
                                  value={task.priority}
                                  onChange={(e) => updateTaskField(sug.id, idx, 'priority', e.target.value)}
                                  className="form-select"
                                  style={{ width: 'auto', minWidth: '100px', padding: '0.3rem 0.6rem', fontSize: '0.75rem', fontWeight: 600, backgroundColor: '#FFFFFF' }}
                                  disabled={!task.selected}
                                >
                                  <option value="LOW">LOW</option>
                                  <option value="MEDIUM">MEDIUM</option>
                                  <option value="HIGH">HIGH</option>
                                  <option value="CRITICAL">CRITICAL</option>
                                </select>
                                <input
                                  type="text"
                                  value={task.title}
                                  onChange={(e) => updateTaskField(sug.id, idx, 'title', e.target.value)}
                                  className="form-input"
                                  style={{ flex: 1, padding: '0.35rem 0.65rem', fontSize: '0.9rem', fontWeight: 600, backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}
                                  disabled={!task.selected}
                                />
                              </div>
                              <input
                                type="text"
                                value={task.description}
                                onChange={(e) => updateTaskField(sug.id, idx, 'description', e.target.value)}
                                className="form-input"
                                placeholder="Task description"
                                style={{ width: '100%', padding: '0.35rem 0.65rem', fontSize: '0.85rem', backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0' }}
                                disabled={!task.selected}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : showReadable ? (
                  <div style={{ margin: '1.25rem 0' }}>
                    {isRequirements && renderRequirements(parsedResponse)}
                    {isScope && renderScope(parsedResponse)}
                    {isPriority && renderPriority(parsedResponse, taskIndex, sug.status)}

                    <button
                      type="button"
                      onClick={() => toggleRaw(sug.id)}
                      style={{ background: 'none', border: 'none', padding: 0, marginTop: '0.75rem', color: '#0F766E', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}
                    >
                      {openRaw[sug.id] ? 'Hide raw JSON' : 'Show raw JSON'}
                    </button>

                    {openRaw[sug.id] && (
                      <pre style={{ backgroundColor: '#F8FAFC', padding: '1.25rem', borderRadius: '8px', fontSize: '0.85rem', overflowX: 'auto', border: '1px solid #E2E8F0', color: '#0F172A', fontFamily: 'monospace', lineHeight: 1.5, maxHeight: '280px', marginTop: '0.75rem' }}>
                        {JSON.stringify(parsedResponse, null, 2)}
                      </pre>
                    )}
                  </div>
                ) : (
                  <div style={{ margin: '1.25rem 0' }}>
                    <pre style={{ backgroundColor: '#F8FAFC', padding: '1.25rem', borderRadius: '8px', fontSize: '0.85rem', overflowX: 'auto', border: '1px solid #E2E8F0', color: '#0F172A', fontFamily: 'monospace', lineHeight: 1.5, maxHeight: '280px' }}>
                      {JSON.stringify(parsedResponse, null, 2)}
                    </pre>
                  </div>
                )}

                <div className="flex justify-between items-center" style={{ borderTop: '1px solid #F1F5F9', paddingTop: '1.25rem', marginTop: '1rem' }}>
                  <div className="text-sm text-secondary flex items-center gap-2">
                    {isPending && (
                      <>
                        <Clock size={16} className="text-muted" />
                        <span>Awaiting Project Manager review</span>
                      </>
                    )}
                    {isApproved && !isTaskBreakdown && (
                      <>
                        <CheckCircle2 size={16} style={{ color: '#10B981' }} />
                        <span style={{ color: '#059669', fontWeight: 500 }}>{approvedMessage}</span>
                      </>
                    )}
                    {isApproved && isTaskBreakdown && (
                      <>
                        <CheckCircle2 size={16} style={{ color: '#10B981' }} />
                        <span style={{ color: '#059669', fontWeight: 500 }}>
                          {selectedCount > 0
                            ? `Approved! Add ${selectedCount} selected task${selectedCount > 1 ? 's' : ''} to ${targetColumn?.name || 'Board'}.`
                            : 'Approved! Select at least one task to add to the board.'}
                        </span>
                      </>
                    )}
                    {isRejected && (
                      <>
                        <XCircle size={16} style={{ color: '#EF4444' }} />
                        <span style={{ color: '#DC2626' }}>Rejected.</span>
                      </>
                    )}
                    {isApplied && (
                      <>
                        <CheckCircle2 size={16} style={{ color: '#10B981' }} />
                        <span style={{ color: '#059669', fontWeight: 500 }}>{appliedMessage}</span>
                      </>
                    )}
                  </div>

                  <div className="flex gap-2.5">
                    {isPending && (
                      <>
                        <button
                          onClick={() => handleReview(sug.id, 'APPROVED')}
                          className="btn btn-success flex items-center gap-1.5"
                          style={{ padding: '0.5rem 1rem' }}
                          disabled={actionLoadingId === sug.id}
                        >
                          <CheckCircle2 size={15} />
                          <span>Approve</span>
                        </button>
                        <button
                          onClick={() => handleReview(sug.id, 'REJECTED')}
                          className="btn btn-danger flex items-center gap-1.5"
                          style={{ padding: '0.5rem 1rem' }}
                          disabled={actionLoadingId === sug.id}
                        >
                          <XCircle size={15} />
                          <span>Reject</span>
                        </button>
                      </>
                    )}
                    {isApproved && !isTaskBreakdown && (
                      <button
                        onClick={() => handleApply(sug.id, sug.type)}
                        className="btn btn-primary flex items-center gap-1.5"
                        style={{ padding: '0.55rem 1.25rem', fontWeight: 600, backgroundColor: '#14B8A6', boxShadow: '0 2px 6px rgba(20, 184, 166, 0.3)' }}
                        disabled={actionLoadingId === sug.id}
                      >
                        <Zap size={15} style={{ fill: 'currentColor' }} />
                        <span>{actionLoadingId === sug.id ? 'Applying...' : applyButtonLabel}</span>
                      </button>
                    )}
                    {isApproved && isTaskBreakdown && (
                      <button
                        onClick={() => handleTaskBreakdownApply(sug.id)}
                        className="btn btn-primary flex items-center gap-1.5"
                        style={{ padding: '0.55rem 1.25rem', fontWeight: 600, backgroundColor: '#14B8A6', boxShadow: '0 2px 6px rgba(20, 184, 166, 0.3)' }}
                        disabled={selectedCount === 0 || actionLoadingId === sug.id}
                      >
                        <CheckSquare size={15} />
                        <span>{actionLoadingId === sug.id ? 'Applying...' : `Add ${selectedCount} Selected Task${selectedCount !== 1 ? 's' : ''} to ${targetColumn?.name || 'Board'}`}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AIAssistant;
