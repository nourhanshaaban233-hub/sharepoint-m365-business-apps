// governance-calendar-view.js
// External JS file for SharePoint Governance Calendar
// Place in SiteAssets folder of the same site

(function() {
    // Configuration
    const CONFIG = {
        listName: 'Governance calendar',
        targetElementId: 'governanceCalendarRoot',
        siteUrl: _spPageContextInfo?.webAbsoluteUrl || window.location.protocol + '//' + window.location.host + _spPageContextInfo?.webServerRelativeUrl
    };

    // Styles (embedded for self-containment)
    const styles = `
        <style>
            .governance-calendar {
                font-family: 'Segoe UI', Roboto, sans-serif;
                max-width: 1400px;
                margin: 0 auto;
                padding: 20px;
                background: #f8f9fa;
                border-radius: 16px;
            }
            .calendar-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 24px;
                flex-wrap: wrap;
                gap: 16px;
            }
            .calendar-header h2 {
                margin: 0;
                color: #1a3e60;
                font-weight: 600;
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .view-buttons {
                display: flex;
                gap: 10px;
            }
            .view-btn {
                padding: 8px 20px;
                border: none;
                border-radius: 40px;
                background: white;
                cursor: pointer;
                font-weight: 500;
                transition: all 0.2s;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
            .view-btn.active {
                background: #1a73e8;
                color: white;
            }
            .calendar-grid {
                background: white;
                border-radius: 20px;
                overflow: auto;
                box-shadow: 0 4px 12px rgba(0,0,0,0.05);
            }
            .calendar-row {
                display: flex;
                border-bottom: 1px solid #e9ecef;
                transition: background 0.2s;
            }
            .calendar-row.header {
                background: #f1f5f9;
                font-weight: 600;
                position: sticky;
                top: 0;
            }
            .calendar-cell {
                flex: 1;
                padding: 16px 12px;
                min-width: 180px;
                word-break: break-word;
            }
            .status-badge {
                display: inline-block;
                padding: 4px 12px;
                border-radius: 30px;
                font-size: 0.8rem;
                font-weight: 500;
            }
            .status-due { background: #ffebee; color: #c62828; }
            .status-today { background: #e8f0fe; color: #1a73e8; }
            .status-week { background: #fff3e0; color: #ed6c02; }
            .status-future { background: #e8f5e9; color: #2e7d32; }
            .status-past { background: #eceff1; color: #546e7a; }
            .loading, .error {
                text-align: center;
                padding: 50px;
                font-size: 1.2rem;
                background: white;
                border-radius: 20px;
            }
            .error { color: #d32f2f; }
            .output-preview {
                background: #f8f9fa;
                padding: 8px 12px;
                border-radius: 12px;
                font-size: 0.9rem;
                margin-top: 6px;
                border-left: 3px solid #1a73e8;
            }
            @media (max-width: 768px) {
                .calendar-cell { padding: 12px 8px; min-width: 150px; }
                .view-btn { padding: 6px 12px; font-size: 0.8rem; }
            }
        </style>
    `;

    // Helper: Parse date like "1st of the month", "3rd of the month", "15th", "Bi-Monthly 1st"
    function parseDateFromText(dateText) {
        if (!dateText) return null;
        
        const lower = dateText.toLowerCase();
        const today = new Date();
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        
        // Patterns: 1st, 2nd, 3rd, 4th, 15th, etc.
        const ordinalMatch = lower.match(/(\d+)(?:st|nd|rd|th)/i);
        if (ordinalMatch) {
            let day = parseInt(ordinalMatch[1]);
            if (day >= 1 && day <= 31) {
                return new Date(currentYear, currentMonth, day);
            }
        }
        
        // Handle "first", "second", "third", "fifteenth" etc.
        const wordMap = {
            'first': 1, '1st': 1,
            'second': 2, '2nd': 2,
            'third': 3, '3rd': 3,
            'fourth': 4, '4th': 4,
            'fifth': 5, '5th': 5,
            'sixth': 6, '6th': 6,
            'seventh': 7, '7th': 7,
            'eighth': 8, '8th': 8,
            'ninth': 9, '9th': 9,
            'tenth': 10, '10th': 10,
            'eleventh': 11, '11th': 11,
            'twelfth': 12, '12th': 12,
            'thirteenth': 13, '13th': 13,
            'fourteenth': 14, '14th': 14,
            'fifteenth': 15, '15th': 15,
            'twentieth': 20, '20th': 20,
            'twenty-fifth': 25, '25th': 25,
            'thirtieth': 30, '30th': 30
        };
        
        for (const [word, day] of Object.entries(wordMap)) {
            if (lower.includes(word)) {
                return new Date(currentYear, currentMonth, day);
            }
        }
        
        // Handle "Bi-Monthly 1st" - take the first occurrence day
        if (lower.includes('bi-monthly')) {
            const dayMatch = lower.match(/(\d+)/);
            if (dayMatch) {
                let day = parseInt(dayMatch[1]);
                if (day >= 1 && day <= 31) return new Date(currentYear, currentMonth, day);
            }
            // Default to 1st for bi-monthly if no day specified
            return new Date(currentYear, currentMonth, 1);
        }
        
        return null;
    }
    
    function getStatus(dateObj) {
        if (!dateObj) return { type: 'future', label: 'Date Pending', priority: 4 };
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const compareDate = new Date(dateObj);
        compareDate.setHours(0, 0, 0, 0);
        
        const diffDays = Math.ceil((compareDate - today) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return { type: 'today', label: '📌 Today', priority: 1 };
        if (diffDays === 1) return { type: 'tomorrow', label: '⏰ Tomorrow', priority: 2 };
        if (diffDays === -1) return { type: 'yesterday', label: '✅ Yesterday', priority: 5 };
        if (diffDays > 0 && diffDays <= 7) return { type: 'week', label: `📅 This week (in ${diffDays} days)`, priority: 3 };
        if (diffDays < 0) return { type: 'past', label: '✓ Past due', priority: 6 };
        return { type: 'future', label: '📆 Upcoming', priority: 4 };
    }
    
    function renderItems(items, viewType = 'all') {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        
        // Process items: add parsed date and status
        const processed = items.map(item => {
            const parsedDate = parseDateFromText(item.Date);
            const status = getStatus(parsedDate);
            return { ...item, parsedDate, status };
        });
        
        // Filter based on view
        let filtered = processed;
        if (viewType === 'today') {
            filtered = processed.filter(i => i.status.type === 'today');
        } else if (viewType === 'week') {
            filtered = processed.filter(i => i.status.type === 'week' || i.status.type === 'tomorrow' || i.status.type === 'today');
        } else if (viewType === 'pending') {
            filtered = processed.filter(i => i.status.type !== 'past');
        }
        
        // Sort by priority (status priority) and date
        filtered.sort((a, b) => {
            if (a.status.priority !== b.status.priority) return a.status.priority - b.status.priority;
            if (a.parsedDate && b.parsedDate) return a.parsedDate - b.parsedDate;
            return 0;
        });
        
        if (filtered.length === 0) {
            return `<div class="loading">✨ No governance items found for this view.</div>`;
        }
        
        return `
            <div class="calendar-grid">
                <div class="calendar-row header">
                    <div class="calendar-cell">📋 Title</div>
                    <div class="calendar-cell">📅 Date Specification</div>
                    <div class="calendar-cell">📊 Status / Timeline</div>
                    <div class="calendar-cell">📄 Output / Deliverable</div>
                </div>
                ${filtered.map(item => `
                    <div class="calendar-row">
                        <div class="calendar-cell">
                            <strong>${escapeHtml(item.Title)}</strong>
                        </div>
                        <div class="calendar-cell">
                            ${escapeHtml(item.Date || '—')}
                            ${item.parsedDate ? `<div style="font-size:0.75rem; color:#5f6368; margin-top:4px;">📆 ${item.parsedDate.toLocaleDateString()}</div>` : ''}
                        </div>
                        <div class="calendar-cell">
                            <span class="status-badge status-${item.status.type === 'today' ? 'today' : (item.status.type === 'week' || item.status.type === 'tomorrow' ? 'week' : item.status.type)}">
                                ${item.status.label}
                            </span>
                        </div>
                        <div class="calendar-cell">
                            ${escapeHtml(item.Output || '—')}
                            ${item.Output ? `<div class="output-preview">📎 ${escapeHtml(item.Output.substring(0, 100))}${item.Output.length > 100 ? '…' : ''}</div>` : ''}
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }
    
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function(c) {
            return c;
        });
    }
    
    async function fetchListData() {
        try {
            const restUrl = `${CONFIG.siteUrl}/_api/web/lists/getbytitle('${encodeURIComponent(CONFIG.listName)}')/items?$select=Title,Date,Output&$top=5000`;
            const response = await fetch(restUrl, {
                headers: {
                    'Accept': 'application/json;odata=verbose',
                    'Content-Type': 'application/json;odata=verbose'
                },
                credentials: 'same-origin'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const data = await response.json();
            const items = data.d.results.map(item => ({
                Title: item.Title || 'Untitled',
                Date: item.Date || '',
                Output: item.Output || ''
            }));
            
            return items;
        } catch (error) {
            console.error('Error fetching list:', error);
            throw new Error('Could not load Governance Calendar. Please ensure you have permissions and the list exists.');
        }
    }
    
    async function initCalendar() {
        const container = document.getElementById(CONFIG.targetElementId);
        if (!container) {
            console.error('Target element not found');
            return;
        }
        
        container.innerHTML = `<div class="loading">📋 Loading Governance Calendar...</div>`;
        document.head.insertAdjacentHTML('beforeend', styles);
        
        try {
            const items = await fetchListData();
            let currentView = 'all';
            
            function render() {
                const html = `
                    <div class="governance-calendar">
                        <div class="calendar-header">
                            <h2>📌 Governance Compliance Calendar</h2>
                            <div class="view-buttons">
                                <button class="view-btn ${currentView === 'all' ? 'active' : ''}" data-view="all">📋 All Items</button>
                                <button class="view-btn ${currentView === 'today' ? 'active' : ''}" data-view="today">⭐ Today’s Submissions</button>
                                <button class="view-btn ${currentView === 'week' ? 'active' : ''}" data-view="week">🗓️ This Week</button>
                                <button class="view-btn ${currentView === 'pending' ? 'active' : ''}" data-view="pending">⏳ Pending & Upcoming</button>
                            </div>
                        </div>
                        ${renderItems(items, currentView)}
                        <div style="margin-top: 20px; font-size: 0.8rem; color: #6c757d; text-align: center;">
                            🗓️ Based on current date: ${new Date().toLocaleDateString()} — Dates parsed from "Date" column (e.g., "1st of the month", "15th", "Bi-Monthly 1st")
                        </div>
                    </div>
                `;
                container.innerHTML = html;
                
                // Attach event listeners
                document.querySelectorAll('.view-btn').forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        currentView = btn.getAttribute('data-view');
                        render();
                    });
                });
            }
            
            render();
        } catch (err) {
            container.innerHTML = `<div class="error">⚠️ ${escapeHtml(err.message)}<br><br>💡 Tip: Verify list name is exactly "Governance calendar" and you have read permissions.</div>`;
        }
    }
    
    // Wait for SharePoint to load and then initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCalendar);
    } else {
        initCalendar();
    }
})();