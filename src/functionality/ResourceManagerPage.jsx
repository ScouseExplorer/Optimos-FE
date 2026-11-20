import React, { useMemo, useState } from 'react';
import InternalAppShell from '../layout/InternalAppShell.jsx';
import { useResourceCrud } from './useResourceCrud';
import './resource-manager.css';

const prettyJson = (value) => JSON.stringify(value, null, 2);

function inferItemId(item) {
  return item?.id || item?.experience_id || item?.opinion_id || item?.post_id || null;
}

const pad = (n) => String(n).padStart(2, '0');

function toLocalInput(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

const emptyForm = (fields) =>
  Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? '']));

function itemToForm(item, fields) {
  return Object.fromEntries(
    fields.map((f) => {
      const raw = item?.[f.name];
      if (raw === null || raw === undefined) return [f.name, f.defaultValue ?? ''];
      if (f.type === 'date') return [f.name, String(raw).slice(0, 10)];
      if (f.type === 'datetime') return [f.name, toLocalInput(raw)];
      return [f.name, String(raw)];
    })
  );
}

function formToPayload(values, fields) {
  const payload = {};
  fields.forEach((f) => {
    const raw = typeof values[f.name] === 'string' ? values[f.name].trim() : values[f.name];
    if (raw === '' || raw === undefined) {
      payload[f.name] = f.required ? '' : null;
    } else if (f.type === 'datetime') {
      payload[f.name] = new Date(raw).toISOString();
    } else if (f.type === 'date' && f.asDateTime) {
      payload[f.name] = `${raw}T00:00:00Z`;
    } else if (f.type === 'number') {
      payload[f.name] = Number(raw);
    } else {
      payload[f.name] = raw;
    }
  });
  return payload;
}

function formatValue(field, value) {
  if (value === null || value === undefined || value === '') return '—';
  if (field.type === 'date') return String(value).slice(0, 10);
  if (field.type === 'datetime') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
  }
  return String(value);
}

export default function ResourceManagerPage({
  title,
  activeNav,
  description,
  listFn,
  createFn,
  updateFn,
  deleteFn,
  payloadHint,
  fields,
}) {
  const useForm = Array.isArray(fields) && fields.length > 0;
  const [formValues, setFormValues] = useState(() => (useForm ? emptyForm(fields) : {}));
  const resetEditor = () => {
    setEditingId(null);
    if (useForm) setFormValues(emptyForm(fields));
    else setPayloadText(payloadHint || '');
  };
  const [payloadText, setPayloadText] = useState(payloadHint || '');
  const [editingId, setEditingId] = useState(null);
  const [localMessage, setLocalMessage] = useState('');

  const {
    items,
    total,
    limit,
    offset,
    isLoading,
    isPageLoading,
    isSaving,
    isDeletingId,
    error,
    refresh,
    loadPage,
    createItem,
    updateItem,
    deleteItem,
  } = useResourceCrud({ listFn, createFn, updateFn, deleteFn });

  const canGoBack = offset > 0;
  const canGoForward = offset + limit < total;

  const parsedPayload = useMemo(() => {
    if (!payloadText.trim()) return null;

    try {
      return { value: JSON.parse(payloadText), error: '' };
    } catch (jsonError) {
      return { value: null, error: jsonError?.message || 'Invalid JSON payload.' };
    }
  }, [payloadText]);

  const onSubmit = async () => {
    let payload;
    if (useForm) {
      const missing = fields.find((f) => f.required && !String(formValues[f.name] ?? '').trim());
      if (missing) {
        setLocalMessage(`${missing.label} is required.`);
        return;
      }
      payload = formToPayload(formValues, fields);
    } else {
      if (!parsedPayload || parsedPayload.error || !parsedPayload.value) {
        setLocalMessage('Payload must be valid JSON before saving.');
        return;
      }
      payload = parsedPayload.value;
    }

    setLocalMessage('');

    try {
      if (editingId) {
        await updateItem(editingId, payload);
        setLocalMessage('Item updated successfully.');
      } else {
        await createItem(payload);
        setLocalMessage('Item created successfully.');
      }

      resetEditor();
    } catch (_error) {
      // Surface API errors from hook state.
    }
  };

  const onDelete = async (id) => {
    if (!id) return;

    const confirmed = window.confirm('Delete this record? This action cannot be undone.');
    if (!confirmed) return;

    setLocalMessage('');

    try {
      await deleteItem(id);
      setLocalMessage('Item deleted.');
      if (editingId === id) resetEditor();
    } catch (_error) {
      // Surface API errors from hook state.
    }
  };

  const onEdit = (item) => {
    const id = inferItemId(item);
    if (!id) {
      setLocalMessage('This item does not expose an editable id field.');
      return;
    }

    setEditingId(id);
    if (useForm) {
      setFormValues(itemToForm(item, fields));
      setLocalMessage('Loaded record into the form. Update it and save changes.');
    } else {
      setPayloadText(prettyJson(item));
      setLocalMessage('Loaded item into editor. Update JSON and save changes.');
    }
  };

  const renderField = (field) => {
    const common = {
      id: `field-${field.name}`,
      value: formValues[field.name] ?? '',
      onChange: (event) =>
        setFormValues((prev) => ({ ...prev, [field.name]: event.target.value })),
    };

    let control;
    if (field.type === 'textarea') {
      control = <textarea {...common} className="resource-input" rows={field.rows || 5} />;
    } else if (field.type === 'select') {
      control = (
        <select {...common} className="resource-input">
          {field.options.map((opt) => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      );
    } else {
      const inputType = field.type === 'datetime' ? 'datetime-local' : field.type || 'text';
      control = (
        <input
          {...common}
          type={inputType}
          className="resource-input"
          min={field.min}
          max={field.max}
          step={field.step}
        />
      );
    }

    return (
      <div className="resource-field" key={field.name}>
        <label htmlFor={common.id}>
          {field.label}{field.required ? ' *' : ''}
        </label>
        {control}
        {field.help && <small className="resource-muted">{field.help}</small>}
      </div>
    );
  };

  return (
    <InternalAppShell title={title} activeNav={activeNav}>
      <main className="resource-page">
        <header className="resource-hero">
          <p className="resource-kicker">User-scoped data</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>

        {(error || localMessage) && (
          <div className={`resource-banner${error ? ' resource-banner--error' : ''}`} role="alert">
            <span>{error || localMessage}</span>
            <button type="button" onClick={refresh} disabled={isLoading || isPageLoading}>
              Refresh
            </button>
          </div>
        )}

        <section className="resource-editor" aria-label="Payload editor">
          <div className="resource-editor__head">
            <h2>{editingId ? 'Update record' : 'Create record'}</h2>
            {editingId && (
              <button type="button" onClick={resetEditor}>
                Cancel edit
              </button>
            )}
          </div>

          {useForm ? (
            <div className="resource-form">{fields.map(renderField)}</div>
          ) : (
            <>
              <textarea
                value={payloadText}
                onChange={(event) => setPayloadText(event.target.value)}
                className="resource-textarea"
                rows={10}
                spellCheck={false}
              />

              {parsedPayload?.error && <p className="resource-json-error">Invalid JSON: {parsedPayload.error}</p>}
            </>
          )}

          <div className="resource-editor__actions">
            <button
              type="button"
              className="resource-primary"
              onClick={onSubmit}
              disabled={(!useForm && Boolean(parsedPayload?.error)) || isSaving}
            >
              {isSaving ? 'Saving...' : editingId ? 'Save update' : 'Create'}
            </button>
          </div>
        </section>

        <section className="resource-list" aria-label="Records list">
          <div className="resource-list__head">
            <h2>Records</h2>
            <span>
              Showing {items.length} of {total}
            </span>
          </div>

          {isLoading && <p className="resource-muted">Loading records...</p>}
          {!isLoading && items.length === 0 && <p className="resource-muted">No records yet.</p>}

          {!isLoading && items.length > 0 && (
            <div className="resource-cards">
              {items.map((item, index) => {
                const id = inferItemId(item);
                return (
                  <article className="resource-card" key={`${id || 'record'}_${index}`}>
                    {useForm ? (
                      <dl className="resource-fields">
                        {fields.map((f) => (
                          <div key={f.name}>
                            <dt>{f.label}</dt>
                            <dd>{formatValue(f, item[f.name])}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <pre>{prettyJson(item)}</pre>
                    )}
                    <div className="resource-card__actions">
                      <button type="button" onClick={() => onEdit(item)} disabled={!id}>Edit</button>
                      <button
                        type="button"
                        className="resource-danger"
                        onClick={() => onDelete(id)}
                        disabled={!id || isDeletingId === id}
                      >
                        {isDeletingId === id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          <div className="resource-pagination">
            <button
              type="button"
              onClick={() => loadPage({ nextLimit: limit, nextOffset: Math.max(offset - limit, 0), withLoader: true })}
              disabled={!canGoBack || isPageLoading}
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => loadPage({ nextLimit: limit, nextOffset: offset + limit, withLoader: true })}
              disabled={!canGoForward || isPageLoading}
            >
              Next
            </button>
          </div>
        </section>
      </main>
    </InternalAppShell>
  );
}
