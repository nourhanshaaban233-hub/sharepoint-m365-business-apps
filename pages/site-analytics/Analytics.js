    <script>
        let allTasks = [];
        let strategyLeaders = [];
        let allObjectives = [];
        let taskUpdates = [];
        let submissionComparisonChart = null;

        $(document).ready(function() {
            loadData();
            
            $('#refreshDataBtn').click(function() {
                loadData();
            });
            
            $('#refreshSubmissionsBtn').click(function() {
                refreshSubmissionChartData();
                refreshSubmissionTable();
            });
            
            $('#refreshTableBtn').click(function() {
                refreshSubmissionTable();
            });
            
            $('#downloadTableBtn').click(function() {
                downloadTableAsImage();
            });
            
            $('#refreshObjectivesBtn').click(function() {
                refreshDepartmentsSummary();
                refreshSummaryCards();
                refreshOwnerLevelsCard();
                refreshCardLayout();
            });
            
            $('#refreshDepartmentsBtn').click(function() {
                refreshDepartmentsSummary();
            });

            // Tab switching
            $('.tab-button').click(function() {
                $('.tab-button').removeClass('active');
                $(this).addClass('active');
                $('.tab-content').removeClass('active');
                $(`#${$(this).data('tab')}`).addClass('active');
            });
        });

        function loadData() {
            // Show loading state
            $('#cardContainer').append('<div class="loading-overlay">Loading data...</div>');
            
            // Load all data
            Promise.all([
                loadTasksFromSharePoint(),
                loadLeadersFromSharePoint(),
                loadObjectivesFromSharePoint(),
                loadTaskUpdatesFromSharePoint()
            ]).then(() => {
                initializeYearFilters();
                initializeSubmissionChart();
                initializeTableFilters();
                refreshSubmissionChartData();
                refreshSubmissionTable();
                populateDepartmentFilter();
                refreshDepartmentsSummary();
                refreshSummaryCards();
                refreshOwnerLevelsCard();
                refreshCardLayout();
            }).catch(error => {
                console.error("Error loading data:", error);
                alert("Error loading data. Please check console for details.");
            }).finally(() => {
                $('.loading-overlay').remove();
            });
        }
        
        function initializeYearFilters() {
            const currentYear = new Date().getFullYear();
            
            $('#submissionsYearFilter, #objectivesYearFilter, #departmentsYearFilter').empty();
            for (let year = currentYear; year >= currentYear - 2; year--) {
                $('#submissionsYearFilter, #objectivesYearFilter, #departmentsYearFilter').append(`<option value="${year}">${year}</option>`);
            }
            
            $('#submissionsYearFilter, #objectivesYearFilter, #departmentsYearFilter').val(currentYear);
            
            const currentMonth = new Date().getMonth() + 1;
            $('#submissionsMonthFilter, #objectivesMonthFilter, #departmentsMonthFilter').val(currentMonth);
        }

        function loadTasksFromSharePoint() {
            return new Promise((resolve, reject) => {
                const siteUrl = _spPageContextInfo.webAbsoluteUrl;
                const listTitle = "Strategy Objective Tasks";
                
                const url = `${siteUrl}/_api/web/lists/getByTitle('${listTitle}')/items?` +
                    `$select=Title,ID,StartDate,EndDate,KPIImpact,Priority,Target,KPI,KPIType,ActualDate,Baseline,Actual,Weight,Score,` +
                    `FunctionContribution,Growth_x0020_Achievement,LeaderView/EMail,Status_x0020_Calculated,MainObjective,` +
                    `Process_x002f_Project,Process,SubProcess,Project,Milestone,LinkofEvidence,Task,LeaderView/EMail,LeaderView/Title,` +
                    `TaskOwner/Title,TaskOwner/EMail,Performance_x0020_Score,TaskOwnerLevel` +
                    `&$expand=LeaderView,TaskOwner&$top=5000`;
                
                $.ajax({
                    url: url,
                    type: "GET",
                    headers: {
                        "accept": "application/json; odata=verbose"
                    },
                    success: function(data) {
                        allTasks = data.d.results;
                        resolve(allTasks);
                    },
                    error: function(error) {
                        console.error("Error loading tasks:", error);
                        reject(error);
                    }
                });
            });
        }

        function loadLeadersFromSharePoint() {
            return new Promise((resolve, reject) => {
                const siteUrl = _spPageContextInfo.webAbsoluteUrl;
                const listTitle = "Strategy Leaders Objectives Positions";
                
                const url = `${siteUrl}/_api/web/lists/getByTitle('${listTitle}')/items?` +
                    `$select=Level,Position,Name/Title,Name/EMail&$expand=Name&$top=5000`;
                
                $.ajax({
                    url: url,
                    type: "GET",
                    headers: {
                        "accept": "application/json; odata=verbose"
                    },
                    success: function(data) {
                        strategyLeaders = data.d.results;
                        resolve(strategyLeaders);
                    },
                    error: function(error) {
                        console.error("Error loading leaders:", error);
                        reject(error);
                    }
                });
            });
        }

        function loadObjectivesFromSharePoint() {
            return new Promise((resolve, reject) => {
                const siteUrl = _spPageContextInfo.webAbsoluteUrl;
                const listTitle = "Strategy Objective Main List";
                
                const url = `${siteUrl}/_api/web/lists/getByTitle('${encodeURIComponent(listTitle)}')/items?` +
                    `$select=Department,MainObjective` +
                    `&$top=5000`;
                
                $.ajax({
                    url: url,
                    type: "GET",
                    headers: {
                        "accept": "application/json; odata=verbose"
                    },
                    success: function(data) {
                        allObjectives = data.d.results;
                        resolve(allObjectives);
                    },
                    error: function(error) {
                        console.error("Error loading objectives:", error);
                        reject(error);
                    }
                });
            });
        }

        function loadTaskUpdatesFromSharePoint() {
            return new Promise((resolve, reject) => {
                const siteUrl = _spPageContextInfo.webAbsoluteUrl;
                const listTitle = "Strategy Objective Task Updates";
                
                const url = `${siteUrl}/_api/web/lists/getByTitle('${encodeURIComponent(listTitle)}')/items?` +
                    `$select=ID,TaskID,Update` +
                    `&$top=5000`;
                
                $.ajax({
                    url: url,
                    type: "GET",
                    headers: {
                        "accept": "application/json; odata=verbose"
                    },
                    success: function(data) {
                        taskUpdates = data.d.results;
                        resolve(taskUpdates);
                    },
                    error: function(error) {
                        console.error("Error loading task updates:", error);
                        resolve([]);
                    }
                });
            });
        }

        function initializeSubmissionChart() {
            createSubmissionComparisonChart();
        }

        function createSubmissionComparisonChart() {
            const ctx = document.getElementById('submissionComparisonChart').getContext('2d');
            
            if (submissionComparisonChart) {
                submissionComparisonChart.destroy();
            }
            
            submissionComparisonChart = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: [], 
                    datasets: [
                        {
                            label: 'Submitted',
                            data: [], 
                            backgroundColor: 'rgba(46, 204, 113, 0.8)', 
                            borderColor: 'rgba(46, 204, 113, 1)',
                            borderWidth: 1
                        },
                        {
                            label: 'Not Submitted',
                            data: [], 
                            backgroundColor: 'rgba(192, 57, 43, 0.8)', 
                            borderColor: 'rgba(192, 57, 43, 1)',
                            borderWidth: 1
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            stacked: false,
                            title: {
                                display: true,
                                text: 'Level'
                            },
                            grid: {
                                display: false
                            }
                        },
                        y: {
                            stacked: false,
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Number of Leaders'
                            },
                            ticks: {
                                stepSize: 1,
                                precision: 0
                            }
                        }
                    },
                    plugins: {
                        tooltip: {
                            callbacks: {
                                title: function(context) {
                                    return `Level: ${context[0].label}`;
                                },
                                label: function(context) {
                                    return `${context.dataset.label}: ${context.raw}`;
                                }
                            },
                            displayColors: false
                        },
                        legend: {
                            position: 'top',
                        },
                        datalabels: {
                            display: true,
                            color: '#fff',
                            font: {
                                weight: 'bold'
                            },
                            formatter: function(value) {
                                return value;
                            },
                            anchor: 'center',
                            align: 'center'
                        }
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index'
                    }
                },
                plugins: [ChartDataLabels]
            });
        }

        function refreshSubmissionChartData() {
            const selectedYear = $('#submissionsYearFilter').val();
            const selectedMonth = $('#submissionsMonthFilter').val();
            
            if (!selectedYear) return;
            
            const levels = {};
            strategyLeaders.forEach(leader => {
                if (leader.Level) { 
                    if (!levels[leader.Level]) {
                        levels[leader.Level] = [];
                    }
                    levels[leader.Level].push(leader);
                }
            });
            
            const levelLabels = [];
            const submittedData = [];
            const notSubmittedData = [];
            
            for (const [level, leaders] of Object.entries(levels)) {
                // Skip if level is null/undefined/empty(as for now as we excluded some level CEO Team Level from compliance and removed Level any ledaer its level null is excluded from chart)
                if (!level) continue;
                
                levelLabels.push(level);
                
                let submittedCount = 0;
                let notSubmittedCount = 0;
                
                leaders.forEach(leader => {
                    let hasSubmitted = false;
                    
                    if (selectedMonth) {
                        const monthKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
                        hasSubmitted = hasLeaderSubmittedInMonth(leader.Name.EMail, monthKey);
                    } else {
                        for (let month = 1; month <= 12; month++) {
                            const monthKey = `${selectedYear}-${String(month).padStart(2, '0')}`;
                            if (hasLeaderSubmittedInMonth(leader.Name.EMail, monthKey)) {
                                hasSubmitted = true;
                                break;
                            }
                        }
                    }
                    
                    if (hasSubmitted) {
                        submittedCount++;
                    } else {
                        notSubmittedCount++;
                    }
                });
                
                submittedData.push(submittedCount);
                notSubmittedData.push(notSubmittedCount);
            }
            
            if (submissionComparisonChart) {
                submissionComparisonChart.data.labels = levelLabels;
                submissionComparisonChart.data.datasets[0].data = submittedData;
                submissionComparisonChart.data.datasets[1].data = notSubmittedData;
                submissionComparisonChart.update();
            }
            
            updateSubmissionSummaryCards();
        }

        function hasLeaderSubmittedInMonth(leaderEmail, monthKey) {
            return allTasks.some(task => {
                if (task.LeaderView && task.LeaderView.EMail === leaderEmail) {
                    const startDate = task.StartDate ? new Date(task.StartDate) : null;
                    const endDate = task.EndDate ? new Date(task.EndDate) : null;
                    
                    if (startDate) {
                        const taskMonth = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}`;
                        if (taskMonth === monthKey) return true;
                    }
                    
                    if (endDate) {
                        const taskMonth = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}`;
                        if (taskMonth === monthKey) return true;
                    }
                }
                return false;
            });
        }

        function initializeTableFilters() {
            const currentYear = new Date().getFullYear();
            const yearFilter = $('#submissionsYearFilter');
            yearFilter.empty();
            
            for (let year = currentYear; year >= currentYear - 2; year--) {
                yearFilter.append(`<option value="${year}">${year}</option>`);
            }
            
            yearFilter.val(currentYear);
            $('#submissionsMonthFilter').val(new Date().getMonth() + 1);
        }

        function refreshSubmissionTable() {
            const selectedYear = $('#submissionsYearFilter').val();
            const selectedMonth = $('#submissionsMonthFilter').val();
            const selectedLevel = $('#submissionsLevelFilter').val();
            const selectedStatus = $('#tableSubmissionStatusFilter').val();
            
            if (!selectedYear) return;
            
            const tableBody = $('#submissionTableBody');
            tableBody.empty();
            
            strategyLeaders.forEach(leader => {
                // Apply level filter
                if (selectedLevel && leader.Level !== selectedLevel) return;
                
                let hasSubmitted = false;
                let tasks = [];
                let monthKey = '';
                
                if (selectedMonth) {
                    monthKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
                    hasSubmitted = hasLeaderSubmittedInMonth(leader.Name.EMail, monthKey);
                    tasks = getLeaderTasksForMonth(leader.Name.EMail, monthKey);
                } else {
                    for (let month = 1; month <= 12; month++) {
                        const currentMonthKey = `${selectedYear}-${String(month).padStart(2, '0')}`;
                        if (hasLeaderSubmittedInMonth(leader.Name.EMail, currentMonthKey)) {
                            hasSubmitted = true;
                            const monthTasks = getLeaderTasksForMonth(leader.Name.EMail, currentMonthKey);
                            tasks = [...tasks, ...monthTasks];
                            monthKey = currentMonthKey; // Use the last month with submissions
                        }
                    }
                }
                
                // Apply submission status filter
                if (selectedStatus === "submitted" && !hasSubmitted) return;
                if (selectedStatus === "not-submitted" && hasSubmitted) return;
                
                const completedTasks = tasks.filter(task => {
                    const status = task.Status_x0020_Calculated || '';
                    return status.toLowerCase().includes("complete") || status.toLowerCase().includes("done");
                }).length;
                
                const totalTasks = tasks.length;
                const completionPercentage = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
                
                // Get updates compliance data
                const updatesCompliance = getLeaderUpdatesCompliance(tasks);
                
                tableBody.append(`
                    <tr>
                        <td>${leader.Level}</td>
                        <td>${leader.Name.Title}</td>
                        <td>${leader.Position}</td>
                        <td>
                            <span class="status-badge ${hasSubmitted ? 'submitted' : 'not-submitted'}">
                                ${hasSubmitted ? 'Submitted' : 'Not Submitted'}
                            </span>
                        </td>
                        <td>
                            <div class="progress-indicator">
                                <div class="progress-bar-small">
                                    <div class="progress-fill" style="width: ${completionPercentage}%"></div>
                                </div>
                                <span class="progress-text">${completedTasks}/${totalTasks}</span>
                            </div>
                        </td>
                        <td>
                            <div class="progress-indicator">
                                <div class="progress-bar-small">
                                    <div class="progress-fill" style="width: ${updatesCompliance.compliancePercentage}%; background-color: ${updatesCompliance.compliancePercentage >= 80 ? '#67d896' : updatesCompliance.compliancePercentage >= 50 ? '#f58e81' : '#ff6b6b'}"></div>
                                </div>
                                <span class="progress-text">${updatesCompliance.tasksWithUpdates}/${totalTasks}</span>
                            </div>
                        </td>
                    </tr>
                `);
            });
            
            updateSubmissionSummaryCards();
        }

        function getLeaderTasksForMonth(leaderEmail, monthKey) {
            return allTasks.filter(task => {
                if (task.LeaderView && task.LeaderView.EMail === leaderEmail) {
                    const startDate = task.StartDate ? new Date(task.StartDate) : null;
                    const endDate = task.EndDate ? new Date(task.EndDate) : null;
                    
                    if (startDate) {
                        const taskMonth = `${startDate.getFullYear()}-${String(startDate.getMonth() + 1).padStart(2, '0')}`;
                        if (taskMonth === monthKey) return true;
                    }
                    
                    if (endDate) {
                        const taskMonth = `${endDate.getFullYear()}-${String(endDate.getMonth() + 1).padStart(2, '0')}`;
                        if (taskMonth === monthKey) return true;
                    }
                }
                return false;
            });
        }

        function getLeaderUpdatesCompliance(tasks) {
            let tasksWithUpdates = 0;
            
            tasks.forEach(task => {
                // Check if this task has any updates
                if (hasTaskUpdates(task.ID)) {
                    tasksWithUpdates++;
                }
            });
            
            return {
                tasksWithUpdates: tasksWithUpdates,
                compliancePercentage: tasks.length > 0 ? Math.round((tasksWithUpdates / tasks.length) * 100) : 0
            };
        }

        function hasTaskUpdates(taskId) {
            // Check if there are any updates for this task
            return taskUpdates.some(update => update.TaskID === taskId);
        }

        function downloadTableAsImage() {
            const table = document.getElementById('submissionStatusTable');
            
            html2canvas(table).then(canvas => {
                const link = document.createElement('a');
                link.download = `submission-status-${$('#submissionsYearFilter').val()}-${$('#submissionsMonthFilter').val() || 'all'}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
            });
        }

        function refreshHierarchyTable() {
            const selectedLevel = $('#hierarchyLevelFilter').val();
            const tableBody = $('#hierarchyTableBody');
            tableBody.empty();
            
            const objectivesMap = {};
            
            allTasks.forEach(task => {
                if (selectedLevel) {
                    const leader = strategyLeaders.find(l => l.Name.EMail === (task.LeaderView?.EMail || ''));
                    if (!leader || leader.Level !== selectedLevel) return;
                }
                
                if (task.Process_x002f_Project !== "Project") return;
                
                const objective = task.MainObjective || 'Uncategorized';
                const project = task.Project || 'Uncategorized';
                const milestone = task.Milestone || 'Uncategorized';
                
                if (!objectivesMap[objective]) {
                    objectivesMap[objective] = {
                        projects: {},
                        allTasks: []
                    };
                }
                
                if (!objectivesMap[objective].projects[project]) {
                    objectivesMap[objective].projects[project] = {
                        milestones: {},
                        allTasks: []
                    };
                }
                
                if (!objectivesMap[objective].projects[project].milestones[milestone]) {
                    objectivesMap[objective].projects[project].milestones[milestone] = {
                        tasks: []
                    };
                }
                
                objectivesMap[objective].projects[project].milestones[milestone].tasks.push(task);
                objectivesMap[objective].projects[project].allTasks.push(task);
                objectivesMap[objective].allTasks.push(task);
            });
            
            for (const [objectiveName, objectiveData] of Object.entries(objectivesMap)) {
                tableBody.append(`
                    <tr class="hierarchy-row objective" data-id="obj-${slugify(objectiveName)}">
                        <td>
                            <span class="toggle-icon"><i class="fas fa-chevron-down"></i></span>
                            ${objectiveName}
                        </td>
                    </tr>
                `);
                
                for (const [projectName, projectData] of Object.entries(objectiveData.projects)) {
                    tableBody.append(`
                        <tbody class="hierarchy-children" data-parent="obj-${slugify(objectiveName)}">
                            <tr class="hierarchy-row project" data-id="proj-${slugify(projectName)}">
                                <td>
                                    <span class="toggle-icon"><i class="fas fa-chevron-down"></i></span>
                                    ${projectName}
                                </td>
                            </tr>
                    `);
                    
                    for (const [milestoneName, milestoneData] of Object.entries(projectData.milestones)) {
                        tableBody.append(`
                                <tbody class="hierarchy-children" data-parent="proj-${slugify(projectName)}">
                                    <tr class="hierarchy-row milestone">
                                        <td>${milestoneName}</td>
                                    </tr>
                                </tbody>
                        `);
                    }
                    
                    tableBody.append(`</tbody>`);
                }
            }
            
            $('.hierarchy-row').click(function() {
                const id = $(this).data('id');
                if (id) {
                    $(this).toggleClass('collapsed');
                    $(`.hierarchy-children[data-parent="${id}"]`).toggleClass('collapsed');
                    $(this).find('.toggle-icon i').toggleClass('fa-chevron-down fa-chevron-right');
                }
            });
        }

        function populateDepartmentFilter() {
            const departmentFilter = $('#departmentFilter');
            departmentFilter.empty();
            departmentFilter.append('<option value="">All Departments</option>');
            
            const departments = [...new Set(allObjectives.map(obj => obj.Department))].sort();
            
            departments.forEach(dept => {
                if (dept) {
                    departmentFilter.append(`<option value="${dept}">${dept}</option>`);
                }
            });
        }

        function refreshDepartmentsSummary() {
            const selectedDepartment = $('#departmentFilter').val();
            const selectedStatus = $('#statusFilter').val();
            const departmentsSummary = $('#departmentsSummary');
            departmentsSummary.find('h2').nextAll().remove();

            const departmentsMap = {};
            allObjectives.forEach(obj => {
                if (selectedDepartment && obj.Department !== selectedDepartment) return;

                const departmentKey = obj.Department || 'No Department';
                if (!departmentsMap[departmentKey]) {
                    departmentsMap[departmentKey] = {
                        total: 0,
                        active: 0,
                        projects: new Set(),
                        milestones: new Set(),
                        processes: new Set(),
                        subprocesses: new Set(),
                        kpis: new Set(),
                        tasks: 0
                    };
                }
                departmentsMap[departmentKey].total++;

                const departmentTasks = allTasks.filter(task => task.MainObjective === obj.MainObjective);
                const hasTasks = departmentTasks.length > 0;
                
                if (hasTasks) {
                    departmentsMap[departmentKey].active++;
                    
                    departmentTasks.forEach(task => {
                        if (task.Project) departmentsMap[departmentKey].projects.add(task.Project);
                        if (task.Milestone) departmentsMap[departmentKey].milestones.add(task.Milestone);
                        if (task.Process) departmentsMap[departmentKey].processes.add(task.Process);
                        if (task.SubProcess) departmentsMap[departmentKey].subprocesses.add(task.SubProcess);
                        if (task.KPI) departmentsMap[departmentKey].kpis.add(task.KPI);
                        departmentsMap[departmentKey].tasks++;
                    });
                }
            });

            for (const [departmentName, departmentData] of Object.entries(departmentsMap)) {
                const isActive = departmentData.active > 0;
                
                if (selectedStatus === "active" && !isActive) continue;
                if (selectedStatus === "inactive" && isActive) continue;
                
                const departmentItem = `
                    <div class="department-item">
                        <div>
                            <h4>${departmentName}</h4>
                            <div style="display: flex; gap: 15px; margin-top: 8px; font-size: 0.85rem;">
                                <span><i class="fas fa-bullseye"></i> ${departmentData.active}/${departmentData.total} Objectives</span>
                                <span><i class="fas fa-tasks"></i> ${departmentData.tasks} Tasks</span>
                                <span><i class="fas fa-project-diagram"></i> ${departmentData.projects.size} Projects</span>
                                <span><i class="fas fa-map-marker-alt"></i> ${departmentData.milestones.size} Milestones</span>
                                <span><i class="fas fa-stream"></i> ${departmentData.processes.size} Processes</span>
                                <span><i class="fas fa-code-branch"></i> ${departmentData.subprocesses.size} Subprocesses</span>
                                <span><i class="fas fa-chart-line"></i> ${departmentData.kpis.size} KPIs</span>
                            </div>
                        </div>
                        <div style="text-align: right;">
                            <span class="status-badge ${isActive ? 'active' : 'inactive'}">
                                ${isActive ? 'Active' : 'Inactive'}
                            </span>
                            <div style="margin-top: 8px; font-size: 0.85rem;">
                                ${Math.round((departmentData.active / departmentData.total) * 100)}% Active
                            </div>
                        </div>
                    </div>
                `;
                departmentsSummary.append(departmentItem);
            }

            if (!$('style:contains(".department-item-scroll")').length) {
                $('<style>').text(`
                    .department-item > div:first-child {
                        overflow-x: auto;
                        white-space: nowrap;
                        padding-bottom: 5px;
                    }
                    .department-item > div:first-child::-webkit-scrollbar {
                        height: 4px;
                    }
                    .department-item > div:first-child::-webkit-scrollbar-thumb {
                        background-color: rgba(0,0,0,0.2);
                        border-radius: 2px;
                    }
                `).appendTo('head');
            }
        }

        function refreshSummaryCards() {
            const selectedDepartment = $('#departmentFilter').val();
            let totalTasks = 0;

            const totalObjectives = allObjectives.filter(obj => 
                (!selectedDepartment || obj.Department === selectedDepartment)
            ).length;

            const activeObjectives = allObjectives.filter(obj => {
                if (selectedDepartment && obj.Department !== selectedDepartment) return false;
                const hasTasks = allTasks.some(task => task.MainObjective === obj.MainObjective);
                return hasTasks;
            }).length;

            const inactiveObjectives = totalObjectives - activeObjectives;

            const projects = new Set();
            const milestones = new Set();
            const processes = new Set();
            const subprocesses = new Set();
            const kpis = new Set();

            allTasks.forEach(task => {
                if (selectedDepartment && !allObjectives.some(obj => obj.Department === selectedDepartment && obj.MainObjective === task.MainObjective)) return;
                if (task.Project) projects.add(task.Project);
                if (task.Milestone) milestones.add(task.Milestone);
                if (task.Process) processes.add(task.Process);
                if (task.SubProcess) subprocesses.add(task.SubProcess);
                if (task.KPI) kpis.add(task.KPI);
                totalTasks++;
            });

            const summaryCards = `
                <div class="summary-card">
                    <h3>Total Objectives</h3>
                    <p>${totalObjectives}</p>
                </div>
                <div class="summary-card">
                    <h3>Active Objectives</h3>
                    <p>${activeObjectives}</p>
                    <p class="sub-text">${totalTasks} Tasks</p>
                </div>
                <div class="summary-card">
                    <h3>Projects</h3>
                    <p>${projects.size}</p>
                    <p class="sub-text">${milestones.size} Milestones</p>
                </div>
                <div class="summary-card">
                    <h3>Processes</h3>
                    <p>${processes.size}</p>
                    <p class="sub-text">${subprocesses.size} Subprocesses</p>
                </div>
                <div class="summary-card">
                    <h3>KPIs</h3>
                    <p>${kpis.size}</p>
                </div>
            `;

            $('#summaryCards').html(summaryCards);
        }

        function refreshOwnerLevelsCard() {
            const selectedDepartment = $('#departmentFilter').val();
            const ownerLevelCounts = {};
            
            const allLevels = [...new Set(allTasks.map(task => task.TaskOwnerLevel).filter(level => level))].sort();
            
            allLevels.forEach(level => {
                ownerLevelCounts[level] = 0;
            });

            allTasks.forEach(task => {
                if (selectedDepartment && !allObjectives.some(obj => obj.Department === selectedDepartment && obj.MainObjective === task.MainObjective)) return;
                
                if (task.TaskOwnerLevel) {
                    ownerLevelCounts[task.TaskOwnerLevel]++;
                }
            });

            let levelsHTML = '';
            for (const level of allLevels) {
                levelsHTML += `
                    <div class="owner-level-item">
                        <h4>${level}</h4>
                        <p>${ownerLevelCounts[level]}</p>
                    </div>
                `;
            }

            $('#ownerLevelsContainer').html(levelsHTML);
        }

        function refreshCardLayout() {
            const selectedDepartment = $('#departmentFilter').val();
            const selectedStatus = $('#statusFilter').val();
            const cardContainer = $('#cardContainer');
            cardContainer.empty();

            const objectivesMap = {};
            allObjectives.forEach(obj => {
                if (selectedDepartment && obj.Department !== selectedDepartment) return;

                const objectiveKey = obj.MainObjective;
                if (!objectivesMap[objectiveKey]) {
                    objectivesMap[objectiveKey] = {
                        department: obj.Department,
                        kpis: new Set(),
                        projects: new Map(),
                        processes: new Map(), 
                        taskCount: 0 
                    };
                }
            });

            allTasks.forEach(task => {
                const objectiveKey = task.MainObjective;
                if (!objectiveKey || !objectivesMap[objectiveKey]) return;

                objectivesMap[objectiveKey].taskCount++;

                if (task.KPI) objectivesMap[objectiveKey].kpis.add(task.KPI);

                if (task.Process_x002f_Project === "Project") {
                    const projectName = task.Project;
                    if (!projectName) return;

                    if (!objectivesMap[objectiveKey].projects.has(projectName)) {
                        objectivesMap[objectiveKey].projects.set(projectName, {
                            milestones: new Set(),
                            kpis: new Set()
                        });
                    }

                    const projectData = objectivesMap[objectiveKey].projects.get(projectName);
                    if (task.Milestone) projectData.milestones.add(task.Milestone);
                    if (task.KPI) projectData.kpis.add(task.KPI);
                }

                if (task.Process_x002f_Project === "Process") {
                    const processName = task.Process;
                    if (!processName) return;

                    if (!objectivesMap[objectiveKey].processes.has(processName)) {
                        objectivesMap[objectiveKey].processes.set(processName, {
                            subprocesses: new Set(),
                            kpis: new Set()
                        });
                    }

                    const processData = objectivesMap[objectiveKey].processes.get(processName);
                    if (task.SubProcess) processData.subprocesses.add(task.SubProcess);
                    if (task.KPI) processData.kpis.add(task.KPI);
                }
            });

            // Build cards
            for (const [objectiveName, objectiveData] of Object.entries(objectivesMap)) {
                const hasTasks = objectiveData.projects.size > 0 || objectiveData.processes.size > 0;

                if (selectedStatus === "active" && !hasTasks) continue;
                if (selectedStatus === "inactive" && hasTasks) continue;

                const totalProjects = objectiveData.projects.size;
                const totalMilestones = Array.from(objectiveData.projects.values()).reduce((sum, project) => sum + project.milestones.size, 0);
                const totalProcesses = objectiveData.processes.size;
                const totalSubprocesses = Array.from(objectiveData.processes.values()).reduce((sum, process) => sum + process.subprocesses.size, 0);
                const totalKPIs = objectiveData.kpis.size;

                const card = `
                    <div class="card">
                        <div class="card-header">
                            <span class="toggle-icon"><i class="fas fa-chevron-down"></i></span>
                            <div style="flex-grow: 1;">
                                <h3>
                                    ${objectiveName}
                                    <span class="dept-tag">${objectiveData.department || 'No Dept'}</span>
                                </h3>
                                <div class="card-subtitle" style="display: flex; gap: 15px; margin-top: 8px;">
                                    <span><i class="fas fa-tasks"></i> ${objectiveData.taskCount} Tasks</span>
                                    <span><i class="fas fa-project-diagram"></i> ${totalProjects} Projects</span>
                                    <span><i class="fas fa-map-marker-alt"></i> ${totalMilestones} Milestones</span>
                                    <span><i class="fas fa-stream"></i> ${totalProcesses} Processes</span>
                                    <span><i class="fas fa-code-branch"></i> ${totalSubprocesses} Subprocesses</span>
                                    <span><i class="fas fa-chart-line"></i> ${totalKPIs} KPIs</span>
                                </div>
                            </div>
                            <span class="status-badge ${hasTasks ? 'active' : 'inactive'}">
                                ${hasTasks ? 'Active' : 'Inactive'}
                            </span>
                        </div>
                        <div class="card-body">
                            ${totalProjects > 0 ? `
                                <div class="sub-card">
                                    <div class="sub-card-header">
                                        <h5><i class="fas fa-project-diagram"></i> Projects (${totalProjects})</h5>
                                    </div>
                                    <div class="sub-card-body">
                                        ${Array.from(objectiveData.projects).map(([projectName, projectData]) => `
                                            <div class="sub-card">
                                                <div class="sub-card-header">
                                                    <h5>${projectName}</h5>
                                                </div>
                                                <div class="sub-card-body">
                                                    ${projectData.milestones.size > 0 ? `
                                                        <p><strong><i class="fas fa-map-marker-alt"></i> Milestones (${projectData.milestones.size}):</strong> 
                                                            ${Array.from(projectData.milestones).map(milestone => `
                                                                ${milestone}
                                                                ${projectData.kpis.size > 0 ? `<span class="kpi-tag">${Array.from(projectData.kpis).join(', ')}</span>` : ''}
                                                            `).join(', ')}
                                                        </p>
                                                    ` : ''}
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}
                            ${totalProcesses > 0 ? `
                                <div class="sub-card">
                                    <div class="sub-card-header">
                                        <h5><i class="fas fa-stream"></i> Processes (${totalProcesses})</h5>
                                    </div>
                                    <div class="sub-card-body">
                                        ${Array.from(objectiveData.processes).map(([processName, processData]) => `
                                            <div class="sub-card">
                                                <div class="sub-card-header">
                                                    <h5>${processName}</h5>
                                                </div>
                                                <div class="sub-card-body">
                                                    ${processData.subprocesses.size > 0 ? `
                                                        <p><strong><i class="fas fa-code-branch"></i> Subprocesses (${processData.subprocesses.size}):</strong> 
                                                            ${Array.from(processData.subprocesses).map(subprocess => `
                                                                ${subprocess}
                                                                ${processData.kpis.size > 0 ? `<span class="kpi-tag">${Array.from(processData.kpis).join(', ')}</span>` : ''}
                                                            `).join(', ')}
                                                        </p>
                                                    ` : ''}
                                                </div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;

                cardContainer.append(card);
            }

            $('.card-header, .sub-card-header').click(function() {
                $(this).next('.card-body, .sub-card-body').toggleClass('expanded');
                $(this).find('.toggle-icon i').toggleClass('fa-chevron-down fa-chevron-right');
            });
        }
       
        function viewLeaderSubmissions(leaderEmail) {
            const leader = strategyLeaders.find(l => l.Name.EMail === leaderEmail);
            if (!leader) return;
            
            const popupContent = `
                <div class="popup-header">
                    <h3>${leader.Name.Title}'s Submissions</h3>
                    <button class="popup-close" onclick="closeTaskPopup()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="popup-content">
                    <div class="task-detail-section">
                        <div class="detail-row">
                            <div class="detail-label">Position:</div>
                            <div class="detail-value">${leader.Position}</div>
                        </div>
                        <div class="detail-row">
                            <div class="detail-label">Level:</div>
                            <div class="detail-value">${leader.Level}</div>
                        </div>
                    </div>
                    
                    <div class="task-detail-section">
                        <h4>Submission History</h4>
                        <table class="submission-table">
                            <thead>
                                <tr>
                                    <th>Month</th>
                                    <th>Status</th>
                                    <th>Tasks</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${generateSubmissionHistoryRows(leaderEmail)}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="popup-footer">
                    <button class="btn" onclick="closeTaskPopup()">
                        <i class="fas fa-check"></i> Close
                    </button>
                </div>
            `;
            
            $('#taskPopup').html(popupContent).addClass('active');
        }

        function generateSubmissionHistoryRows(leaderEmail) {
            const currentYear = $('#submissionsYearFilter').val();
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                               'July', 'August', 'September', 'October', 'November', 'December'];
            
            let rows = '';
            
            for (let month = 1; month <= 12; month++) {
                const monthKey = `${currentYear}-${String(month).padStart(2, '0')}`;
                const hasSubmitted = hasLeaderSubmittedInMonth(leaderEmail, monthKey);
                const tasks = getLeaderTasksForMonth(leaderEmail, monthKey);
                
                rows += `
                    <tr>
                        <td>${monthNames[month - 1]}</td>
                        <td>
                            <span class="status-badge ${hasSubmitted ? 'submitted' : 'not-submitted'}">
                                ${hasSubmitted ? 'Submitted' : 'Not Submitted'}
                            </span>
                        </td>
                        <td>${tasks.length} tasks</td>
                    </tr>
                `;
            }
            
            return rows;
        }

        function closeTaskPopup() {
            $('#taskPopup').removeClass('active');
        }

        function getInitials(name) {
            return name.split(' ').map(part => part[0]).join('').toUpperCase().substring(0, 2);
        }

        function stringToColor(str) {
            let hash = 0;
            for (let i = 0; i < str.length; i++) {
                hash = str.charCodeAt(i) + ((hash << 5) - hash);
            }
            let color = '#';
            for (let i = 0; i < 3; i++) {
                const value = (hash >> (i * 8)) & 0xFF;
                color += ('00' + value.toString(16)).substr(-2);
            }
            return color;
        }

        function calculateCompletionPercentage(tasks) {
            if (!tasks || tasks.length === 0) return 0;
            
            const completed = tasks.filter(task => {
                const status = task.Status_x0020_Calculated || '';
                return status.toLowerCase().includes("complete") || status.toLowerCase().includes("done");
            }).length;
            
            return Math.round((completed / tasks.length) * 100);
        }

        function getMilestoneStatus(tasks) {
            if (tasks.length === 0) return 'not-submitted';
            
            const allComplete = tasks.every(task => {
                const status = task.Status_x0020_Calculated || '';
                return status.toLowerCase().includes("complete") || status.toLowerCase().includes("done");
            });
            
            const someComplete = tasks.some(task => {
                const status = task.Status_x0020_Calculated || '';
                return status.toLowerCase().includes("complete") || status.toLowerCase().includes("done");
            });
            
            if (allComplete) return 'submitted';
            if (someComplete) return 'partial';
            return 'not-submitted';
        }

        function getMilestoneStatusText(tasks) {
            const status = getMilestoneStatus(tasks);
            return status === 'submitted' ? 'Completed' : 
                   status === 'partial' ? 'In Progress' : 'Not Started';
        }

        function slugify(text) {
            return text.toString().toLowerCase()
                .replace(/\s+/g, '-')           
                .replace(/[^\w\-]+/g, '')       
                .replace(/\-\-+/g, '-')         
                .replace(/^-+/, '')            
                .replace(/-+$/, '');            
        }

        function updateSubmissionSummaryCards() {
            const selectedYear = $('#submissionsYearFilter').val();
            const selectedMonth = $('#submissionsMonthFilter').val();
            const selectedLevel = $('#submissionsLevelFilter').val();
            
            let totalLeaders = 0;
            let submittedLeaders = 0;
            let notSubmittedLeaders = 0;

            strategyLeaders.forEach(leader => {
                if (selectedLevel && leader.Level !== selectedLevel) return;
                
                totalLeaders++;
                
                let hasSubmitted = false;
                
                if (selectedMonth) {
                    const monthKey = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}`;
                    hasSubmitted = hasLeaderSubmittedInMonth(leader.Name.EMail, monthKey);
                } else {
                    for (let month = 1; month <= 12; month++) {
                        const monthKey = `${selectedYear}-${String(month).padStart(2, '0')}`;
                        if (hasLeaderSubmittedInMonth(leader.Name.EMail, monthKey)) {
                            hasSubmitted = true;
                            break;
                        }
                    }
                }
                
                if (hasSubmitted) {
                    submittedLeaders++;
                } else {
                    notSubmittedLeaders++;
                }
            });

            $('#totalLeadersCount').text(totalLeaders);
            $('#submittedLeadersCount').text(submittedLeaders);
            $('#notSubmittedLeadersCount').text(notSubmittedLeaders);
            
            const submittedPercentage = totalLeaders > 0 ? Math.round((submittedLeaders / totalLeaders) * 100) : 0;
            const notSubmittedPercentage = totalLeaders > 0 ? Math.round((notSubmittedLeaders / totalLeaders) * 100) : 0;
            
            $('#submittedPercentage').text(`${submittedPercentage}%`);
            $('#notSubmittedPercentage').text(`${notSubmittedPercentage}%`);
        }
    </script>