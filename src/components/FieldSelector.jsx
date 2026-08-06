import { h } from 'preact';
import { DAILY_FIELDS } from '../lib/constants.js';

export function FieldSelector({ selectedFields, setSelectedFields, PRESETS }) {
    return (
        <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
                <div className="text-sm text-gray-700">Select fields to include</div>
                <div className="text-sm muted">{selectedFields.length} selected</div>
            </div>
            <div className="field-list grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-auto p-2 bg-gray-50 rounded">
                <div className="col-span-full flex gap-2 items-center">
                    <button onClick={() => setSelectedFields(DAILY_FIELDS.slice())} className="btn btn-sm btn-ghost">Select all</button>
                    <button onClick={() => setSelectedFields([])} className="btn btn-sm btn-ghost">Clear</button>
                    <div className="ml-2 flex gap-2">
                        {Object.keys(PRESETS).map(k => (
                            <button key={k} onClick={() => setSelectedFields(PRESETS[k])} className="btn btn-sm btn-ghost">{k}</button>
                        ))}
                    </div>
                </div>
                {DAILY_FIELDS.map(field => (
                    <label key={field} className="flex items-center gap-2">
                        <input type="checkbox" checked={selectedFields.includes(field)} onChange={() => setSelectedFields(prev => prev.includes(field) ? prev.filter(f => f !== field) : [...prev, field])} />
                        <span className="text-xs">{field.replace(/_/g, ' ')}</span>
                    </label>
                ))}
            </div>
        </div>
    );
}
