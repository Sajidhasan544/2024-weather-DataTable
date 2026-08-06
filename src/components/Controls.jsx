import { h } from 'preact';
import { FieldSelector } from './FieldSelector.jsx';

export function Controls({ startDate, endDate, setStartDate, setEndDate, today, fetchWeather, selectedFields, setSelectedFields, PRESETS }) {
    return (
        <section className="controls-card mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
                <div className="flex gap-3 items-end">
                    <div>
                        <label className="block text-sm text-gray-700">Start date</label>
                        <input type="date" value={startDate} onInput={e => setStartDate(e.target.value)} max={today} className="border rounded px-2 py-1" />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-700">End date</label>
                        <input type="date" value={endDate} onInput={e => setEndDate(e.target.value)} max={today} className="border rounded px-2 py-1" />
                    </div>
                    <div>
                        <button onClick={fetchWeather} className="btn btn-primary">Fetch</button>
                    </div>
                </div>

                <FieldSelector selectedFields={selectedFields} setSelectedFields={setSelectedFields} PRESETS={PRESETS} />
            </div>
        </section>
    );
}
