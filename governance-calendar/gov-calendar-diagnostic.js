// gov-calendar-diagnostic.js
// Diagnostic tool to check SharePoint list

(async function() {
    const siteUrl = _spPageContextInfo?.webAbsoluteUrl || window.location.protocol + '//' + window.location.host + _spPageContextInfo?.webServerRelativeUrl;
    
    console.log('=== Governance Calendar Diagnostic ===');
    console.log('Site URL:', siteUrl);
    
    // Try to get all lists first
    try {
        const listsUrl = `${siteUrl}/_api/web/lists?$select=Title,BaseTemplate&$top=100`;
        const listsResponse = await fetch(listsUrl, {
            headers: { 'Accept': 'application/json;odata=verbose' },
            credentials: 'same-origin'
        });
        
        if (listsResponse.ok) {
            const listsData = await listsResponse.json();
            const allLists = listsData.d.results.map(l => ({ 
                Title: l.Title, 
                Template: l.BaseTemplate,
                IsHidden: l.Hidden
            }));
            
            console.log('=== ALL LISTS IN THIS SITE ===');
            allLists.forEach(list => {
                console.log(`- "${list.Title}" (Template: ${list.Template})`);
            });
            
            // Check specifically for governance calendar
            const govLists = allLists.filter(l => 
                l.Title.toLowerCase().includes('governance') || 
                l.Title.toLowerCase().includes('calendar')
            );
            
            if (govLists.length > 0) {
                console.log('=== POTENTIAL MATCHES ===');
                govLists.forEach(l => console.log(`✓ "${l.Title}"`));
            } else {
                console.log('❌ No list found with "governance" or "calendar" in the name');
                console.log('Please check the exact list name in your SharePoint site');
            }
        } else {
            console.error('Failed to fetch lists:', listsResponse.status);
        }
    } catch (error) {
        console.error('Diagnostic error:', error);
    }
    
    // Try to access the specific list
    const listNamesToTry = [
        'Governance calendar',
        'Governance Calendar',
        'Governance%20calendar',
        'governance calendar',
        'Governance_calendar'
    ];
    
    console.log('\n=== TESTING SPECIFIC LIST NAMES ===');
    
    for (const listName of listNamesToTry) {
        try {
            const testUrl = `${siteUrl}/_api/web/lists/getbytitle('${encodeURIComponent(listName)}')/items?$top=1`;
            const response = await fetch(testUrl, {
                headers: { 'Accept': 'application/json;odata=verbose' },
                credentials: 'same-origin'
            });
            
            if (response.ok) {
                console.log(`✅ SUCCESS! List found with name: "${listName}"`);
                const data = await response.json();
                console.log(`   - Total items: ${data.d.results.length}`);
                if (data.d.results.length > 0) {
                    console.log(`   - Sample columns:`, Object.keys(data.d.results[0]));
                }
                break;
            } else {
                console.log(`❌ Failed with name: "${listName}" - Status: ${response.status}`);
            }
        } catch (e) {
            console.log(`❌ Error with name: "${listName}"`);
        }
    }
    
    console.log('\n=== DIAGNOSTIC COMPLETE ===');
    console.log('Copy the output above and share it for troubleshooting');
})();