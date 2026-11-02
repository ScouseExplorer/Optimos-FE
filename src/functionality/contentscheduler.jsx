import React, { useEffect, useState, useCallback } from 'react';
import './contentscheduler.css';
import InternalAppShell from '../layout/InternalAppShell.jsx';
import { chatService } from '../api/chatService';
import { userDataService } from '../api/userDataService';

/* ══════════════════════════════════════════
   CONSTANTS & DATA
══════════════════════════════════════════ */

const MONTH_NAMES = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
];

const EMPTY_FORM = { text:'', date:'', time:'', status:'' };

const formatPost = post => {
  const scheduledAt = post.scheduled_at ? new Date(post.scheduled_at) : null;
  const hasScheduledAt = scheduledAt && !Number.isNaN(scheduledAt.getTime());
  const date = hasScheduledAt
    ? `${scheduledAt.getFullYear()}-${String(scheduledAt.getMonth() + 1).padStart(2, '0')}-${String(scheduledAt.getDate()).padStart(2, '0')}`
    : '';

  return {
    ...post,
    id: post.id ?? post.post_id,
    text: post.body ?? post.content ?? post.title ?? '',
    date,
    time: hasScheduledAt
      ? `${String(scheduledAt.getHours()).padStart(2, '0')}:${String(scheduledAt.getMinutes()).padStart(2, '0')}`
      : '',
  };
};

/* ══════════════════════════════════════════
   TOAST HOOK
══════════════════════════════════════════ */

function useToasts() {
  const [toasts, setToasts] = useState([]);
  const showToast = useCallback(msg => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, hiding: false }]);
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, hiding: true } : t));
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 280);
    }, 2800);
  }, []);
  return { toasts, showToast };
}

function ToastContainer({ toasts }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast${t.hiding ? ' toast--hiding' : ''}`}>
          <span className="toast__icon">✓</span>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

const ArrowRightIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" strokeWidth="2">
    <path d="M5 12h14M12 5l7 7-7 7" />
  </svg>
);

/* ══════════════════════════════════════════
   CALENDAR
══════════════════════════════════════════ */

function Calendar({ year, month, posts, onDayClick, onPostClick, onMonthChange }) {
  const today = new Date();

  const firstDay  = new Date(year, month, 1);
  let startDow    = firstDay.getDay();
  startDow        = startDow === 0 ? 6 : startDow - 1;
  const daysInMon = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = startDow - 1; i >= 0; i--) cells.push({ day: daysInPrev - i, cur: false });
  for (let d = 1; d <= daysInMon; d++) cells.push({ day: d, cur: true });
  while (cells.length % 7 !== 0) {
    cells.push({ day: cells.filter(c => !c.cur).length - startDow + 1, cur: false });
  }

  const pad = n => String(n).padStart(2, '0');

  return (
    <div className="calendar-card">
      <div className="cal-header">
        <span className="cal-header__month">{MONTH_NAMES[month]} {year}</span>
        <div className="cal-nav">
          <button className="cal-nav__btn" onClick={() => onMonthChange(-1)}>‹</button>
          <button className="cal-nav__btn" onClick={() => onMonthChange(1)}>›</button>
        </div>
      </div>

      <div className="cal-days-header">
        {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => (
          <div key={d} className="cal-day-name">{d}</div>
        ))}
      </div>

      <div className="cal-grid">
        {cells.map(({ day, cur }, idx) => {
          const dateStr = `${year}-${pad(month + 1)}-${pad(day)}`;
          const isToday = cur && day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
          const dayPosts = cur ? posts.filter(p => p.date === dateStr) : [];

          return (
            <div
              key={idx}
              className={`cal-cell${!cur ? ' cal-cell--other-month' : ''}${isToday ? ' cal-cell--today' : ''}`}
              onClick={() => cur && onDayClick(dateStr)}
            >
              <div className="cal-cell__num">{day}</div>
              {dayPosts.slice(0, 2).map(p => (
                <div
                  key={p.id}
                  className={`cal-post cal-post--${p.status}`}
                  onClick={e => { e.stopPropagation(); onPostClick(p); }}
                >
                  {p.text}
                </div>
              ))}
              {dayPosts.length > 2 && (
                <div style={{ fontSize: '.6rem', color: 'var(--muted)', paddingLeft: '.35rem' }}>
                  +{dayPosts.length - 2} more
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   POST QUEUE
══════════════════════════════════════════ */

function PostQueue({ posts, filter, onFilterChange, onEdit, onDelete }) {
  const filtered = filter === 'all' ? posts : posts.filter(p => p.status === filter);
  const sorted   = [...filtered].sort((a, b) => a.date.localeCompare(b.date));
  const statuses = [...new Set(posts.map(post => post.status).filter(Boolean))];

  const fmtDate = dateStr => {
    const d = new Date(dateStr + 'T12:00:00');
    return `${d.getDate()} ${MONTH_NAMES[d.getMonth()].slice(0, 3)}`;
  };

  return (
    <div className="queue-panel">
      <div className="queue-header">
        <span className="queue-title">Post queue</span>
        <div className="queue-filter">
          {['all', ...statuses].map(f => (
            <button
              key={f}
              className={`filter-btn${filter === f ? ' filter-btn--active' : ''}`}
              onClick={() => onFilterChange(f)}
            >
              {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="queue-list">
        {sorted.length === 0 && (
          <div style={{ textAlign:'center', padding:'2rem', color:'var(--muted)', fontSize:'.82rem' }}>
            No posts in this filter
          </div>
        )}
        {sorted.map(p => (
          <div key={p.id} className="queue-item" onClick={() => onEdit(p)}>
            <div className="queue-item__top">
              <div className="queue-item__text">{p.text || 'Content unavailable'}</div>
              <span className={`queue-status queue-status--${p.status || 'unknown'}`}>
                {p.status || 'Status unavailable'}
              </span>
            </div>
            <div className="queue-item__meta">
              <div className="queue-meta-left">
                <span className="queue-date">
                  {p.date ? fmtDate(p.date) : 'Date unavailable'}
                  {p.time ? ` · ${p.time}` : ''}
                </span>
              </div>
              <div className="queue-actions" onClick={e => e.stopPropagation()}>
                <button className="qa-btn" title="Edit"   onClick={() => onEdit(p)}>✏</button>
                <button className="qa-btn" title="Delete" onClick={() => onDelete(p.id)}>✕</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   COMPOSE MODAL
══════════════════════════════════════════ */

function ComposeModal({ isOpen, initial, onClose, onSave, onGenerate, isGenerating, isSaving }) {
  const [form, setForm]           = useState(EMPTY_FORM);
  const [charCount, setCharCount] = useState(0);

  React.useEffect(() => {
    if (isOpen) {
      const next = initial
        ? { text: initial.text || '', date: initial.date || '', time: initial.time || '', status: initial.status || '' }
        : EMPTY_FORM;
      setForm(next);
      setCharCount((next.text||'').length);
    }
  }, [isOpen, initial]);

  const set = field => e => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleTextChange = e => {
    setForm(prev => ({ ...prev, text: e.target.value }));
    setCharCount(e.target.value.length);
  };

  const generateAI = async () => {
    const idea = await onGenerate();
    if (idea) {
      setForm(prev => ({ ...prev, text: idea }));
      setCharCount(idea.length);
    }
  };

  return (
    <div
      className={`modal-overlay${isOpen ? ' modal-overlay--open' : ''}`}
      onClick={e => e.target.classList.contains('modal-overlay') && onClose()}
    >
      <div className="modal">
        <div className="modal__header">
          <span className="modal__title">NEW <span>POST</span></span>
          <button className="modal__close" onClick={onClose}>×</button>
        </div>

        <div className="modal__body">
          {/* AI generate */}
          <button type="button" className="ai-bar" onClick={generateAI} disabled={isGenerating}>
            <span className="ai-bar__icon">✨</span>
            <span className="ai-bar__text">{isGenerating ? 'Generating...' : 'Generate post idea with AI'}</span>
            {ArrowRightIcon}
          </button>

          {/* Content */}
          <div>
            <label className="form-label">Content</label>
            <textarea
              className="form-input"
              rows={5}
              placeholder="Write your post here... or hit ✨ above to generate one."
              value={form.text}
              onChange={handleTextChange}
            />
            <div className="char-row">
              <span className="char-count">{charCount}</span>
            </div>
          </div>

          {/* Date & time */}
          <div className="form-row">
            <div>
              <label className="form-label">Schedule date</label>
              <input className="form-input" type="date" value={form.date} onChange={set('date')} />
            </div>
            <div>
              <label className="form-label">Time</label>
              <input className="form-input" type="time" value={form.time} onChange={set('time')} />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="form-label">Status</label>
            <select className="form-input" value={form.status} onChange={set('status')}>
              <option value="" disabled>Select status</option>
              {initial?.status && !['scheduled', 'draft'].includes(initial.status) && (
                <option value={initial.status}>{initial.status}</option>
              )}
              <option value="scheduled">Scheduled</option>
              <option value="draft">Save as draft</option>
            </select>
          </div>
        </div>

        <div className="modal__footer">
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-grad" onClick={() => onSave(form)} disabled={isSaving}>
            {isSaving ? 'Saving...' : form.status === 'draft' ? 'Save draft' : 'Schedule post'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   ROOT PAGE
══════════════════════════════════════════ */

export default function ContentScheduler() {
  const { toasts, showToast } = useToasts();

  const [posts, setPosts]         = useState([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [view,  setView          ] = useState('month');
  const [filter, setFilter]       = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editPost, setEditPost]   = useState(null);

  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const loadPosts = useCallback(async () => {
    const page = await userDataService.listPosts({ limit: 100, offset: 0 });
    setPosts(page.items.map(formatPost));
    setTotalPosts(page.total);
  }, []);

  useEffect(() => {
    let active = true;

    userDataService.listPosts({ limit: 100, offset: 0 })
      .then(page => {
        if (!active) return;
        setPosts(page.items.map(formatPost));
        setTotalPosts(page.total);
      })
      .catch(loadError => {
        if (active) setError(loadError?.message || 'Unable to load posts.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const changeMonth = delta => {
    setCalendarDate(current => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  };

  const openCompose = (post = null) => { setEditPost(post); setModalOpen(true); };
  const closeModal  = () => { setModalOpen(false); setEditPost(null); };

  const savePost = async form => {
    if (!form.text.trim()) {
      setError('Please add content before saving.');
      return;
    }

    if (!form.status) {
      setError('Choose a status before saving.');
      return;
    }

    if (form.status === 'scheduled' && (!form.date || !form.time)) {
      setError('Choose a date and time for a scheduled post.');
      return;
    }

    const payload = {
      title: form.text.trim().split(/\r?\n/)[0],
      body: form.text.trim(),
      status: form.status,
      scheduled_at: form.status === 'draft'
        ? null
        : new Date(`${form.date}T${form.time}`).toISOString(),
    };

    setIsSaving(true);
    setError('');
    try {
      if (editPost?.id != null) {
        await userDataService.updatePost(editPost.id, payload);
      } else {
        await userDataService.createPost(payload);
      }
      showToast(form.status === 'draft' ? 'Draft saved' : 'Post saved');
      closeModal();
      try {
        await loadPosts();
      } catch (loadError) {
        setError(`Post saved, but the list could not be refreshed: ${loadError?.message || 'Unknown error'}`);
      }
    } catch (saveError) {
      setError(saveError?.message || 'Unable to save post.');
    } finally {
      setIsSaving(false);
    }
  };

  const deletePost = async id => {
    if (id == null) return;
    setError('');
    try {
      await userDataService.deletePost(id);
      showToast('Post deleted');
      try {
        await loadPosts();
      } catch (loadError) {
        setError(`Post deleted, but the list could not be refreshed: ${loadError?.message || 'Unknown error'}`);
      }
    } catch (deleteError) {
      setError(deleteError?.message || 'Unable to delete post.');
    }
  };

  const generateAI = async () => {
    setIsGenerating(true);
    setError('');
    try {
      const idempotencyKey = typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `ai_${Date.now()}_${Math.random().toString(16).slice(2)}`;
      const response = await chatService.createChat({
        userMessage: 'Generate a LinkedIn post draft.',
        idempotencyKey,
      });
      const generatedText = response.assistant_response || response.response || response.ai_message;
      if (!generatedText) {
        throw new Error('The backend did not return generated post content.');
      }
      return generatedText;
    } catch (generationError) {
      setError(generationError?.message || 'Unable to generate post content.');
      return '';
    } finally {
      setIsGenerating(false);
    }
  };

  const scheduled = posts.filter(p => p.status === 'scheduled').length;
  const drafts    = posts.filter(p => p.status === 'draft').length;
  const published = posts.filter(p => p.status === 'published').length;

  return (
    <>
      <ToastContainer toasts={toasts} />
      <InternalAppShell title="Content Scheduler" activeNav="content">
        <main className="scheduler-main">
          {/* Header */}
          <div className="page-header">
            <div>
              <h1 className="page-header__title">CONTENT <span>SCHEDULER</span></h1>
              <p className="page-header__sub">Plan, write and schedule your LinkedIn posts in one place.</p>
            </div>
            <div className="page-header__actions">
              <div className="view-toggle">
                {['month','week','list'].map(v => (
                  <button
                    key={v}
                    className={`view-btn${view === v ? ' view-btn--active' : ''}`}
                    onClick={() => { setView(v); showToast(`Switched to ${v} view`); }}
                  >
                    {v.charAt(0).toUpperCase() + v.slice(1)}
                  </button>
                ))}
              </div>
              <button className="btn-grad" onClick={() => openCompose()}>+ New post</button>
            </div>
          </div>

          {error && <div className="scheduler-error" role="alert">{error}</div>}

          {/* Stats */}
          <div className="stats-row">
            <div className="stat-mini">
              <div className="stat-mini__label">Scheduled</div>
              <div className="stat-mini__val" style={{ color:'var(--violet)' }}>{scheduled}</div>
              <div className="stat-mini__sub">in loaded backend posts</div>
            </div>
            <div className="stat-mini">
              <div className="stat-mini__label">Drafts</div>
              <div className="stat-mini__val" style={{ color:'var(--amber)' }}>{drafts}</div>
              <div className="stat-mini__sub">in loaded backend posts</div>
            </div>
            <div className="stat-mini">
              <div className="stat-mini__label">Published</div>
              <div className="stat-mini__val" style={{ color:'var(--green)' }}>{published}</div>
              <div className="stat-mini__sub">in loaded backend posts</div>
            </div>
          </div>

          {/* Calendar + queue */}
          <div className="content-grid">
            {isLoading
              ? <p>Loading posts...</p>
              : (
                <>
                  {totalPosts > posts.length && (
                    <p>Showing {posts.length} of {totalPosts} posts returned by backend.</p>
                  )}
                  <Calendar
                    year={year}
                    month={month}
                    posts={posts}
                    onDayClick={date => openCompose({ date })}
                    onPostClick={post => openCompose(post)}
                    onMonthChange={changeMonth}
                  />
                  <PostQueue
                    posts={posts}
                    filter={filter}
                    onFilterChange={setFilter}
                    onEdit={openCompose}
                    onDelete={deletePost}
                  />
                </>
              )}
          </div>
        </main>
      </InternalAppShell>

      <ComposeModal
        isOpen={modalOpen}
        initial={editPost}
        onClose={closeModal}
        onSave={savePost}
        onGenerate={generateAI}
        isGenerating={isGenerating}
        isSaving={isSaving}
      />
    </>
  );
}