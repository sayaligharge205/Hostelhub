document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const adminNameElement = document.getElementById('adminName');
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    const studentsTableBody = document.getElementById('students-table-body');
    const logsTableBody = document.getElementById('logs-table-body');
    const complaintsTableBody = document.getElementById('complaints-table-body');
    const refreshStudentsBtn = document.getElementById('refresh-students');
    const refreshLogsBtn = document.getElementById('refresh-logs');
    const refreshComplaintsBtn = document.getElementById('refresh-complaints');
    const refreshFeedbackBtn = document.getElementById('refresh-feedback');
    
    // Global search elements
    const globalSearchInput = document.getElementById('global-search');
    const globalSearchBtn = document.getElementById('global-search-btn');
    
    // Toggle search button
    const toggleSearchBtn = document.getElementById('toggle-search-btn');
    const studentSearchSection = document.querySelector('.student-search-section');
    
    // Student search elements
    const studentNameSearch = document.getElementById('student-name-search');
    const studentEmailSearch = document.getElementById('student-email-search');
    const studentGrSearch = document.getElementById('student-gr-search');
    const studentCourseSearch = document.getElementById('student-course-search');
    const studentYearSearch = document.getElementById('student-year-search');
    const studentStatusSearch = document.getElementById('student-status-search');
    const searchStudentsBtn = document.getElementById('search-students-btn');
    const clearStudentsSearchBtn = document.getElementById('clear-students-search-btn');
    
    // Other search inputs
    const logSearchInput = document.getElementById('log-search');
    const searchLogsBtn = document.getElementById('search-logs-btn');
    const complaintSearchInput = document.getElementById('complaint-search');
    const searchComplaintsBtn = document.getElementById('search-complaints-btn');
    
    // Feedback elements
    const feedbackTableBody = document.getElementById('feedback-table-body');
    const feedbackSearchInput = document.getElementById('feedback-search');
    const searchFeedbackBtn = document.getElementById('search-feedback-btn');
    const feedbackCategoryFilterSelect = document.getElementById('feedback-category-filter');
    const feedbackRatingFilterSelect = document.getElementById('feedback-rating-filter');
    const feedbackStatusFilterSelect = document.getElementById('feedback-status-filter');
    const applyFeedbackFiltersBtn = document.getElementById('apply-feedback-filters');
    const clearFeedbackFiltersBtn = document.getElementById('clear-feedback-filters');
    
    // Modal elements
    const complaintModal = document.getElementById('complaintModal');
    const closeModalBtn = document.querySelector('.close-modal');
    const complaintDetailsDiv = document.getElementById('complaintDetails');
    const complaintResponseForm = document.getElementById('complaintResponseForm');
    const complaintIdInput = document.getElementById('complaintId');
    const complaintStatusSelect = document.getElementById('complaintStatus');
    const adminResponseTextarea = document.getElementById('adminResponse');
    const responseMessageDiv = document.getElementById('responseMessage');
    
    // Locations Tab Functionality
    const addLocationBtn = document.getElementById('add-location-btn');
    const locationsTableBody = document.getElementById('locations-table-body');
    const locationModal = document.getElementById('locationModal');
    const locationForm = document.getElementById('locationForm');
    const locationModalTitle = document.getElementById('locationModalTitle');
    const locationMessage = document.getElementById('locationMessage');
    const locationCloseBtn = document.querySelector('.location-close');
    
    // Feedback modal elements
    const feedbackModal = document.getElementById('feedbackModal');
    const feedbackCloseBtn = document.querySelector('.feedback-close');
    const feedbackDetailsDiv = document.getElementById('feedbackDetails');
    const feedbackResponseForm = document.getElementById('feedbackResponseForm');
    const feedbackIdInput = document.getElementById('feedbackId');
    const feedbackStatusSelect = document.getElementById('feedbackStatus');
    const feedbackAdminResponseTextarea = document.getElementById('feedbackAdminResponse');
    const feedbackResponseMessageDiv = document.getElementById('feedbackResponseMessage');
    
    // Notice management elements
    const noticesTableBody = document.getElementById('notices-table-body');
    const refreshNoticesBtn = document.getElementById('refresh-notices');
    const noticeSearchInput = document.getElementById('notice-search');
    const searchNoticesBtn = document.getElementById('search-notices-btn');
    const noticeStatusFilterSelect = document.getElementById('notice-status-filter');
    const applyNoticeFiltersBtn = document.getElementById('apply-notice-filters');
    const clearNoticeFiltersBtn = document.getElementById('clear-notice-filters');
    const addNoticeBtn = document.getElementById('add-notice-btn');
    
    // Notice modal elements
    const noticeModal = document.getElementById('noticeModal');
    const noticeCloseBtn = document.querySelector('.notice-close');
    const noticeForm = document.getElementById('noticeForm');
    const noticeModalTitle = document.getElementById('noticeModalTitle');
    const noticeIdInput = document.getElementById('noticeId');
    const noticeTitleInput = document.getElementById('noticeTitle');
    const noticeContentInput = document.getElementById('noticeContent');
    const noticeImageInput = document.getElementById('noticeImage');
    const noticeStatusSelect = document.getElementById('noticeStatus');
    const currentImageContainer = document.getElementById('currentImageContainer');
    const currentImage = document.getElementById('currentImage');
    const noticeMessageDiv = document.getElementById('noticeMessage');
    
    // State
    let studentsData = [];
    let logsData = [];
    let complaintsData = [];
    let locationsData = [];
    let feedbackData = [];
    let studentSearchFilters = {
        name: '',
        email: '',
        grNumber: '',
        course: '',
        year: '',
        status: ''
    };
    let logSearchQuery = '';
    let complaintSearchQuery = '';
    let globalSearchQuery = '';
    let feedbackSearchQuery = '';
    let feedbackCategoryFilter = '';
    let feedbackRatingFilter = '';
    let feedbackStatusFilter = '';
    let noticesData = [];
    let noticeSearchQuery = '';
    let noticeStatusFilter = '';
    
    // Check admin authentication
    checkAdminAuth();
    
    // Load initial data
    loadStudentsData();
    loadLogsData();
    loadComplaintsData();
    
    // Event listeners
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Remove active class from all tabs and contents
            tabs.forEach(t => t.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked tab and corresponding content
            this.classList.add('active');
            document.getElementById(`${tabId}-tab`).classList.add('active');
            
            // Load data if needed
            if (tabId === 'students' && studentsData.length === 0) {
                loadStudentsData();
            } else if (tabId === 'logs' && logsData.length === 0) {
                loadLogsData();
            } else if (tabId === 'complaints' && complaintsData.length === 0) {
                loadComplaintsData();
            } else if (tabId === 'locations' && locationsData.length === 0) {
                loadLocations();
            } else if (tabId === 'feedback' && feedbackData.length === 0) {
                loadFeedback();
            }
        });
    });
    
    refreshStudentsBtn.addEventListener('click', loadStudentsData);
    refreshLogsBtn.addEventListener('click', loadLogsData);
    refreshComplaintsBtn.addEventListener('click', loadComplaintsData);
    refreshFeedbackBtn.addEventListener('click', loadFeedback);
    
    // Global search event listeners
    globalSearchBtn.addEventListener('click', function() {
        globalSearchQuery = globalSearchInput.value.trim().toLowerCase();
        if (globalSearchQuery) {
            performGlobalSearch();
        }
    });
    
    globalSearchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            globalSearchQuery = globalSearchInput.value.trim().toLowerCase();
            if (globalSearchQuery) {
                performGlobalSearch();
            }
        }
    });
    
    // Toggle search button event listener
    toggleSearchBtn.addEventListener('click', function() {
        if (studentSearchSection.style.display === 'none') {
            studentSearchSection.style.display = 'block';
            toggleSearchBtn.innerHTML = '<i class="fa fa-times"></i> Hide Search';
        } else {
            studentSearchSection.style.display = 'none';
            toggleSearchBtn.innerHTML = '<i class="fa fa-search"></i> Search';
        }
    });
    
    // Student search functionality
    searchStudentsBtn.addEventListener('click', function() {
        updateStudentSearchFilters();
        console.log("Search button clicked, filters updated:", studentSearchFilters);
        loadStudentsData(); // Reload data with filters
    });
    
    // Add Enter key event listeners to student search fields
    [studentNameSearch, studentEmailSearch, studentGrSearch].forEach(input => {
        input.addEventListener('keyup', function(e) {
            if (e.key === 'Enter') {
                updateStudentSearchFilters();
                loadStudentsData(); // Reload data with filters
            }
        });
    });
    
    // Clear student search filters
    clearStudentsSearchBtn.addEventListener('click', function() {
        clearStudentSearchFilters();
        loadStudentsData(); // Reload data without filters
    });
    
    // Update student search filters
    function updateStudentSearchFilters() {
        studentSearchFilters = {
            name: studentNameSearch.value.trim().toLowerCase(),
            email: studentEmailSearch.value.trim().toLowerCase(),
            grNumber: studentGrSearch.value.trim().toLowerCase(),
            course: studentCourseSearch.value,
            year: studentYearSearch.value,
            status: studentStatusSearch.value
        };
        
        console.log("Updated search filters:", studentSearchFilters);
    }
    
    // Clear student search filters
    function clearStudentSearchFilters() {
        studentNameSearch.value = '';
        studentEmailSearch.value = '';
        studentGrSearch.value = '';
        studentCourseSearch.value = '';
        studentYearSearch.value = '';
        studentStatusSearch.value = '';
        
        studentSearchFilters = {
            name: '',
            email: '',
            grNumber: '',
            course: '',
            year: '',
            status: ''
        };
    }
    
    // Other search event listeners
    searchLogsBtn.addEventListener('click', function() {
        logSearchQuery = logSearchInput.value.trim().toLowerCase();
        displayLogsData();
    });
    
    logSearchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            logSearchQuery = logSearchInput.value.trim().toLowerCase();
            displayLogsData();
        }
    });
    
    searchComplaintsBtn.addEventListener('click', function() {
        complaintSearchQuery = complaintSearchInput.value.trim().toLowerCase();
        displayComplaintsData();
    });
    
    complaintSearchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            complaintSearchQuery = complaintSearchInput.value.trim().toLowerCase();
            displayComplaintsData();
        }
    });
    
    // Modal event listeners
    closeModalBtn.addEventListener('click', closeModal);
    window.addEventListener('click', function(event) {
        if (event.target === complaintModal) {
            closeModal();
        }
    });
    
    complaintResponseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        submitComplaintResponse();
    });
    
    // Event listeners for feedback filters
    searchFeedbackBtn.addEventListener('click', function() {
        feedbackSearchQuery = feedbackSearchInput.value.trim().toLowerCase();
        displayFeedbackData();
    });

    feedbackSearchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            feedbackSearchQuery = feedbackSearchInput.value.trim().toLowerCase();
            displayFeedbackData();
        }
    });

    applyFeedbackFiltersBtn.addEventListener('click', function() {
        feedbackCategoryFilter = feedbackCategoryFilterSelect.value;
        feedbackRatingFilter = feedbackRatingFilterSelect.value;
        feedbackStatusFilter = feedbackStatusFilterSelect.value;
        displayFeedbackData();
    });

    clearFeedbackFiltersBtn.addEventListener('click', function() {
        feedbackCategoryFilterSelect.value = '';
        feedbackRatingFilterSelect.value = '';
        feedbackStatusFilterSelect.value = '';
        feedbackSearchInput.value = '';
        
        feedbackCategoryFilter = '';
        feedbackRatingFilter = '';
        feedbackStatusFilter = '';
        feedbackSearchQuery = '';
        
        displayFeedbackData();
    });

    // Add these event listeners
    feedbackCloseBtn.addEventListener('click', closeFeedbackModal);

    window.addEventListener('click', function(event) {
        if (event.target === feedbackModal) {
            closeFeedbackModal();
        }
    });

    feedbackResponseForm.addEventListener('submit', function(e) {
        e.preventDefault();
        submitFeedbackResponse();
    });
    
    // Event listeners for notice management
    refreshNoticesBtn.addEventListener('click', loadNotices);

    searchNoticesBtn.addEventListener('click', function() {
        noticeSearchQuery = noticeSearchInput.value.trim().toLowerCase();
        displayNoticesData();
    });

    noticeSearchInput.addEventListener('keyup', function(e) {
        if (e.key === 'Enter') {
            noticeSearchQuery = noticeSearchInput.value.trim().toLowerCase();
            displayNoticesData();
        }
    });

    applyNoticeFiltersBtn.addEventListener('click', function() {
        noticeStatusFilter = noticeStatusFilterSelect.value;
        displayNoticesData();
    });

    clearNoticeFiltersBtn.addEventListener('click', function() {
        noticeStatusFilterSelect.value = '';
        noticeSearchInput.value = '';
        
        noticeStatusFilter = '';
        noticeSearchQuery = '';
        
        displayNoticesData();
    });

    // Add notice button event listener
    addNoticeBtn.addEventListener('click', function() {
        openNoticeModal();
    });

    // Notice close button event listener
    if (noticeCloseBtn) {
        noticeCloseBtn.addEventListener('click', function() {
            closeNoticeModal();
        });
    }

    // Notice image input change event
    if (noticeImageInput) {
        noticeImageInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                const file = this.files[0];
                
                // Validate file type
                const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
                if (!validTypes.includes(file.type)) {
                    alert('Please upload a valid image file (JPEG, PNG, GIF, WebP)');
                    this.value = '';
                    return;
                }
                
                // Validate file size (max 5MB)
                if (file.size > 5 * 1024 * 1024) {
                    alert('File size must be less than 5MB');
                    this.value = '';
                    return;
                }
                
                // Show image preview
                const reader = new FileReader();
                reader.onload = function(e) {
                    const currentImage = document.getElementById('currentImage');
                    const currentImageContainer = document.getElementById('currentImageContainer');
                    
                    currentImage.src = e.target.result;
                    currentImageContainer.style.display = 'block';
                    
                    // Remove any previous "removeImage" flag
                    const removeImageFlag = document.querySelector('input[name="removeImage"]');
                    if (removeImageFlag) removeImageFlag.remove();
                    
                    // Hide remove button since we're replacing the image
                    const removeImageBtn = document.getElementById('removeImageBtn');
                    if (removeImageBtn) removeImageBtn.style.display = 'none';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    // Upload image button listener
    const uploadImageBtn = document.getElementById('uploadImageBtn');
    if (uploadImageBtn) {
        uploadImageBtn.addEventListener('click', uploadNoticeImage);
    }
    
    // Save notice button listener
    const saveNoticeBtn = document.getElementById('saveNoticeBtn');
    if (saveNoticeBtn) {
        saveNoticeBtn.addEventListener('click', submitNotice);
    }
    
    // Initialize the notice image preview functionality
    setupNoticeImagePreview();
    
    // Functions
    function checkAdminAuth() {
        fetch('/api/admin')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Admin not authenticated');
                }
                return response.json();
            })
            .then(adminData => {
                adminNameElement.textContent = adminData.name || adminData.username;
            })
            .catch(error => {
                console.error('Error:', error);
                window.location.href = '/admin-login.html';
            });
    }
    
    // Global search function
    function performGlobalSearch() {
        console.log('Performing global search for:', globalSearchQuery);
        
        // Make sure all data is loaded
        Promise.all([
            studentsData.length === 0 ? fetchStudentsData() : Promise.resolve(studentsData),
            logsData.length === 0 ? fetchLogsData() : Promise.resolve(logsData),
            complaintsData.length === 0 ? fetchComplaintsData() : Promise.resolve(complaintsData),
            locationsData.length === 0 ? fetchLocationsData() : Promise.resolve(locationsData)
        ]).then(([students, logs, complaints, locations]) => {
            // Search in students
            const studentsResults = searchInStudents(globalSearchQuery);
            
            // Search in logs
            const logsResults = searchInLogs(globalSearchQuery);
            
            // Search in complaints
            const complaintsResults = searchInComplaints(globalSearchQuery);
            
            // Search in locations
            const locationsResults = searchInLocations(globalSearchQuery);
            
            // Show results count in console
            console.log('Search results:', {
                students: studentsResults.length,
                logs: logsResults.length, 
                complaints: complaintsResults.length,
                locations: locationsResults.length
            });
            
            // Determine which tab to activate based on results
            let tabToActivate = '';
            let maxResults = 0;
            
            if (studentsResults.length > maxResults) {
                maxResults = studentsResults.length;
                tabToActivate = 'students';
                
                // Update student search input with global search query
                studentNameSearch.value = globalSearchQuery;
                updateStudentSearchFilters();
                // Display filtered results
                displayStudentsData(studentsResults);
            }
            
            if (logsResults.length > maxResults) {
                maxResults = logsResults.length;
                tabToActivate = 'logs';
                
                // Update logs search input with global search query
                logSearchInput.value = globalSearchQuery;
                logSearchQuery = globalSearchQuery;
                // Display filtered results
                displayLogsData(logsResults);
            }
            
            if (complaintsResults.length > maxResults) {
                maxResults = complaintsResults.length;
                tabToActivate = 'complaints';
                
                // Update complaints search input with global search query
                complaintSearchInput.value = globalSearchQuery;
                complaintSearchQuery = globalSearchQuery;
                // Display filtered results
                displayComplaintsData(complaintsResults);
            }
            
            if (locationsResults.length > maxResults) {
                maxResults = locationsResults.length;
                tabToActivate = 'locations';
                
                // Display filtered results
                displayLocations(locationsResults);
            }
            
            // If no results found
            if (maxResults === 0) {
                alert('No results found for "' + globalSearchQuery + '"');
                return;
            }
            
            // Activate the appropriate tab
            document.querySelector(`.tab[data-tab="${tabToActivate}"]`).click();
        });
    }
    
    // Helper search functions
    function searchInStudents(query) {
        return studentsData.filter(student => {
            const fullName = `${student.first_name} ${student.last_name}`.toLowerCase();
            return fullName.includes(query) || 
                  (student.email && student.email.toLowerCase().includes(query)) ||
                  (student.gr_number && student.gr_number.toLowerCase().includes(query)) ||
                  (student.phone_number && student.phone_number.includes(query));
        });
    }
    
    function searchInLogs(query) {
        return logsData.filter(log => {
            const fullName = `${log.first_name} ${log.last_name}`.toLowerCase();
            const studentId = log.student_id.toString();
            const reason = log.reason ? log.reason.toLowerCase() : '';
            const destination = log.destination ? log.destination.toLowerCase() : '';
            
            return fullName.includes(query) || 
                   studentId.includes(query) ||
                   reason.includes(query) ||
                   destination.includes(query);
        });
    }
    
    function searchInComplaints(query) {
        return complaintsData.filter(complaint => {
            const fullName = `${complaint.first_name} ${complaint.last_name}`.toLowerCase();
            const studentId = complaint.student_id.toString();
            const subject = complaint.subject.toLowerCase();
            const description = complaint.description ? complaint.description.toLowerCase() : '';
            
            return fullName.includes(query) || 
                   studentId.includes(query) || 
                   subject.includes(query) ||
                   description.includes(query);
        });
    }
    
    function searchInLocations(query) {
        return locationsData.filter(location => {
            const locationName = location.location_name.toLowerCase();
            const locationType = formatLocationType(location.location_type).toLowerCase();
            
            return locationName.includes(query) || locationType.includes(query);
        });
    }
    
    // Fetch data functions that return promises
    function fetchStudentsData() {
        return fetch('/api/admin/students')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch students data');
                }
                return response.json();
            })
            .then(data => {
                studentsData = data;
                return data;
            });
    }
    
    function fetchLogsData() {
        return fetch('/api/admin/logs')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch logs data');
                }
                return response.json();
            })
            .then(data => {
                logsData = data;
                return data;
            });
    }
    
    function fetchComplaintsData() {
        return fetch('/api/admin/complaints')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch complaints data');
                }
                return response.json();
            })
            .then(data => {
                complaintsData = data;
                return data;
            });
    }
    
    function fetchLocationsData() {
        return fetch('/api/nearby-locations')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch locations data');
                }
                return response.json();
            })
            .then(data => {
                locationsData = data;
                return data;
            });
    }
    
    function loadStudentsData() {
        studentsTableBody.innerHTML = '<tr><td colspan="8" class="loading-data">Loading student data...</td></tr>';
        
        // Build the URL with search parameters if filters are active
        let url = '/api/admin/students';
        
        if (hasActiveStudentFilters()) {
            const params = new URLSearchParams();
            
            if (studentSearchFilters.name) {
                params.append('name', studentSearchFilters.name);
            }
            
            if (studentSearchFilters.email) {
                params.append('email', studentSearchFilters.email);
            }
            
            if (studentSearchFilters.grNumber) {
                params.append('gr_number', studentSearchFilters.grNumber);
            }
            
            if (studentSearchFilters.course) {
                params.append('course', studentSearchFilters.course);
            }
            
            if (studentSearchFilters.year) {
                params.append('year', studentSearchFilters.year);
            }
            
            if (studentSearchFilters.status) {
                params.append('status', studentSearchFilters.status);
            }
            
            url += '?' + params.toString();
            console.log('Search URL:', url);
            console.log('Active filters:', studentSearchFilters);
        }
        
        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch students data');
                }
                return response.json();
            })
            .then(data => {
                console.log(`Received ${data.length} students from server`);
                studentsData = data;
                displayStudentsData();
            })
            .catch(error => {
                console.error('Error:', error);
                studentsTableBody.innerHTML = '<tr><td colspan="8" class="loading-data">Error loading students data. Please try again.</td></tr>';
            });
    }
    
    function displayStudentsData(filteredData = null) {
        // Use either filtered data (if provided) or all data
        const dataToDisplay = filteredData || studentsData;
        
        if (dataToDisplay.length === 0) {
            studentsTableBody.innerHTML = '<tr><td colspan="8" class="loading-data">No students found matching your criteria.</td></tr>';
            return;
        }
        
        let html = '';
        
        dataToDisplay.forEach(student => {
            html += `
                <tr>
                    <td>${student.id}</td>
                    <td>${student.first_name} ${student.last_name}</td>
                    <td>${student.gr_number}</td>
                    <td>${student.course} / ${student.branch}</td>
                    <td>${student.email}</td>
                    <td>${student.phone_number}</td>
                    <td><span class="status-badge status-${student.status}">${student.status === 'inHostel' ? 'In Hostel' : 'Out of Hostel'}</span></td>
                    <td>
                        <div class="actions">
                            <button class="action-btn view-btn" data-id="${student.id}">View</button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        studentsTableBody.innerHTML = html;
        
        // Add event listeners to view buttons
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const studentId = this.getAttribute('data-id');
                viewStudentDetails(studentId);
            });
        });
    }
    
    // Check if any student filters are active
    function hasActiveStudentFilters() {
        return Object.values(studentSearchFilters).some(value => value !== '');
    }
    
    // View student details
    function viewStudentDetails(studentId) {
        alert(`View student details functionality for ID: ${studentId} coming soon!`);
    }
    
    function loadLogsData() {
        logsTableBody.innerHTML = '<tr><td colspan="7" class="loading-data">Loading log data...</td></tr>';
        
        fetch('/api/admin/logs')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch logs data');
                }
                return response.json();
            })
            .then(data => {
                logsData = data;
                displayLogsData();
            })
            .catch(error => {
                console.error('Error:', error);
                logsTableBody.innerHTML = '<tr><td colspan="7" class="loading-data">Error loading logs data. Please try again.</td></tr>';
            });
    }
    
    function displayLogsData(filteredData = null) {
        // Use either provided filtered data or apply search filter to all logs
        let dataToDisplay = filteredData;
        
        if (!dataToDisplay) {
            dataToDisplay = logsData;
            
            // Apply search filter if any
            if (logSearchQuery) {
                dataToDisplay = logsData.filter(log => {
                    const fullName = `${log.first_name} ${log.last_name}`.toLowerCase();
                    const studentId = log.student_id.toString();
                    
                    return fullName.includes(logSearchQuery) || studentId.includes(logSearchQuery);
                });
            }
        }
        
        if (dataToDisplay.length === 0) {
            logsTableBody.innerHTML = '<tr><td colspan="7" class="loading-data">No logs found matching your criteria.</td></tr>';
            return;
        }
        
        let html = '';
        
        dataToDisplay.forEach(log => {
            const timestamp = new Date(log.timestamp).toLocaleString();
            let expectedReturn = '';
            
            if (log.expected_return_time) {
                expectedReturn = new Date(log.expected_return_time).toLocaleString();
            }
            
            html += `
                <tr>
                    <td>${log.id}</td>
                    <td>${log.first_name} ${log.last_name} (ID: ${log.student_id})</td>
                    <td>${log.log_type === 'entry' ? 'Entry' : 'Exit'}</td>
                    <td>${timestamp}</td>
                    <td>${log.reason || '-'}</td>
                    <td>${log.destination || '-'}</td>
                    <td>${expectedReturn || '-'}</td>
                </tr>
            `;
        });
        
        logsTableBody.innerHTML = html;
    }
    
    function loadComplaintsData() {
        complaintsTableBody.innerHTML = '<tr><td colspan="6" class="loading-data">Loading complaint data...</td></tr>';
        
        fetch('/api/admin/complaints')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch complaints data');
                }
                return response.json();
            })
            .then(data => {
                complaintsData = data;
                displayComplaintsData();
            })
            .catch(error => {
                console.error('Error:', error);
                complaintsTableBody.innerHTML = '<tr><td colspan="6" class="loading-data">Error loading complaints data. Please try again.</td></tr>';
            });
    }
    
    function displayComplaintsData(filteredData = null) {
        // Use either provided filtered data or apply search filter to all complaints
        let dataToDisplay = filteredData;
        
        if (!dataToDisplay) {
            dataToDisplay = complaintsData;
            
            // Apply search filter if any
            if (complaintSearchQuery) {
                dataToDisplay = complaintsData.filter(complaint => {
                    const fullName = `${complaint.first_name} ${complaint.last_name}`.toLowerCase();
                    const studentId = complaint.student_id.toString();
                    const subject = complaint.subject.toLowerCase();
                    
                    return fullName.includes(complaintSearchQuery) || 
                           studentId.includes(complaintSearchQuery) || 
                           subject.includes(complaintSearchQuery);
                });
            }
        }
        
        if (dataToDisplay.length === 0) {
            complaintsTableBody.innerHTML = '<tr><td colspan="6" class="loading-data">No complaints found matching your criteria.</td></tr>';
            return;
        }
        
        let html = '';
        
        dataToDisplay.forEach(complaint => {
            const date = new Date(complaint.created_at).toLocaleString();
            
            html += `
                <tr>
                    <td>${complaint.id}</td>
                    <td>${complaint.first_name} ${complaint.last_name} (ID: ${complaint.student_id})</td>
                    <td>${complaint.subject}</td>
                    <td>${date}</td>
                    <td><span class="status-badge status-${complaint.status}">${complaint.status}</span></td>
                    <td>
                        <div class="actions">
                            <button class="action-btn view-complaint-btn" data-id="${complaint.id}">View</button>
                            <button class="action-btn respond-btn" data-id="${complaint.id}">Respond</button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        complaintsTableBody.innerHTML = html;
        
        // Add event listeners
        document.querySelectorAll('.view-complaint-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const complaintId = this.getAttribute('data-id');
                viewComplaintDetails(complaintId);
            });
        });
        
        document.querySelectorAll('.respond-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const complaintId = this.getAttribute('data-id');
                openResponseModal(complaintId);
            });
        });
    }
    
    function viewComplaintDetails(complaintId) {
        const complaint = complaintsData.find(c => c.id == complaintId);
        
        if (!complaint) {
            alert('Complaint not found');
            return;
        }
        
        // Create a simple alert with complaint details for now
        alert(`
            Complaint Details:
            
            ID: ${complaint.id}
            Student: ${complaint.first_name} ${complaint.last_name} (ID: ${complaint.student_id})
            Subject: ${complaint.subject}
            Description: ${complaint.description}
            Status: ${complaint.status}
            Submitted: ${new Date(complaint.created_at).toLocaleString()}
            
            ${complaint.admin_response ? `Admin Response: ${complaint.admin_response}` : 'No response yet'}
        `);
    }
    
    function openResponseModal(complaintId) {
        const complaint = complaintsData.find(c => c.id == complaintId);
        
        if (!complaint) {
            alert('Complaint not found');
            return;
        }
        
        // Fill complaint details
        complaintDetailsDiv.innerHTML = `
            <div class="complaint-info">
                <p><strong>ID:</strong> ${complaint.id}</p>
                <p><strong>Student:</strong> ${complaint.first_name} ${complaint.last_name} (ID: ${complaint.student_id})</p>
                <p><strong>Subject:</strong> ${complaint.subject}</p>
                <p><strong>Description:</strong> ${complaint.description}</p>
                <p><strong>Current Status:</strong> ${complaint.status}</p>
                <p><strong>Submitted:</strong> ${new Date(complaint.created_at).toLocaleString()}</p>
            </div>
        `;
        
        // Set form values
        complaintIdInput.value = complaint.id;
        complaintStatusSelect.value = complaint.status;
        adminResponseTextarea.value = complaint.admin_response || '';
        
        // Show modal
        complaintModal.style.display = 'block';
    }
    
    function closeModal() {
        complaintModal.style.display = 'none';
        responseMessageDiv.textContent = '';
        responseMessageDiv.className = '';
    }
    
    function submitComplaintResponse() {
        const complaintId = complaintIdInput.value;
        const status = complaintStatusSelect.value;
        const adminResponse = adminResponseTextarea.value.trim();
        
        if (!adminResponse) {
            showResponseMessage('Please enter a response', 'error');
            return;
        }
        
        // Prepare data for submission
        const data = `complaintId=${complaintId}&status=${status}&adminResponse=${encodeURIComponent(adminResponse)}`;
        
        fetch('/api/admin/respond-complaint', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: data
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to submit response');
            }
            return response.text();
        })
        .then(result => {
            showResponseMessage('Response submitted successfully!', 'success');
            
            // Reload complaints data after submission
            setTimeout(() => {
                closeModal();
                loadComplaintsData();
            }, 1500);
        })
        .catch(error => {
            console.error('Error:', error);
            showResponseMessage('Failed to submit response. Please try again.', 'error');
        });
    }
    
    function showResponseMessage(message, type) {
        responseMessageDiv.textContent = message;
        responseMessageDiv.className = type;
    }
    
    // Load locations data
    function loadLocations() {
        locationsTableBody.innerHTML = '<tr><td colspan="5" class="loading-data">Loading locations data...</td></tr>';
        
        fetch('/api/nearby-locations')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch locations data');
                }
                return response.json();
            })
            .then(locations => {
                displayLocations(locations);
            })
            .catch(error => {
                console.error('Error:', error);
                locationsTableBody.innerHTML = '<tr><td colspan="5" class="error-data">Failed to load locations data. Please try again.</td></tr>';
            });
    }
    
    // Display locations in the table
    function displayLocations(locations) {
        if (locations.length === 0) {
            locationsTableBody.innerHTML = '<tr><td colspan="5" class="no-data">No nearby locations found. Add your first location using the "Add New Location" button.</td></tr>';
            return;
        }
        
        let html = '';
        locations.forEach(location => {
            html += `
                <tr>
                    <td>${location.id}</td>
                    <td>${location.location_name}</td>
                    <td>${formatLocationType(location.location_type)}</td>
                    <td><a href="${location.map_link}" target="_blank" class="map-link">View on Maps</a></td>
                    <td class="actions">
                        <button class="action-btn edit-location" data-id="${location.id}">Edit</button>
                        <button class="action-btn delete-location" data-id="${location.id}">Delete</button>
                    </td>
                </tr>
            `;
        });
        
        locationsTableBody.innerHTML = html;
        
        // Add event listeners for edit and delete buttons
        document.querySelectorAll('.edit-location').forEach(btn => {
            btn.addEventListener('click', function() {
                const locationId = this.getAttribute('data-id');
                openEditLocationModal(locationId);
            });
        });
        
        document.querySelectorAll('.delete-location').forEach(btn => {
            btn.addEventListener('click', function() {
                const locationId = this.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this location? This action cannot be undone.')) {
                    deleteLocation(locationId);
                }
            });
        });
    }
    
    // Format location type for display
    function formatLocationType(type) {
        const typeMap = {
            'hospital': 'Hospital',
            'cafe': 'Cafe',
            'restaurant': 'Restaurant',
            'medical': 'Medical Store',
            'market': 'Market/Bazaar',
            'laundry': 'Laundry',
            'library': 'Library',
            'gym': 'Gym',
            'park': 'Park',
            'other': 'Other'
        };
        
        return typeMap[type] || type;
    }
    
    // Open modal to add a new location
    addLocationBtn.addEventListener('click', function() {
        locationModalTitle.textContent = 'Add New Location';
        locationForm.reset();
        document.getElementById('locationId').value = '';
        locationMessage.textContent = '';
        locationMessage.className = '';
        locationModal.style.display = 'block';
    });
    
    // Close location modal
    locationCloseBtn.addEventListener('click', function() {
        locationModal.style.display = 'none';
    });
    
    // Close modal when clicking outside the content
    window.addEventListener('click', function(event) {
        if (event.target === locationModal) {
            locationModal.style.display = 'none';
        }
    });
    
    // Open modal to edit a location
    function openEditLocationModal(locationId) {
        fetch(`/api/nearby-locations/${locationId}`)
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch location data');
                }
                return response.json();
            })
            .then(location => {
                locationModalTitle.textContent = 'Edit Location';
                document.getElementById('locationId').value = location.id;
                document.getElementById('locationName').value = location.location_name;
                document.getElementById('locationType').value = location.location_type;
                document.getElementById('locationLink').value = location.map_link;
                locationMessage.textContent = '';
                locationMessage.className = '';
                locationModal.style.display = 'block';
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Failed to load location data. Please try again.');
            });
    }
    
    // Handle location form submission
    locationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const locationId = document.getElementById('locationId').value;
        const locationName = document.getElementById('locationName').value;
        const locationType = document.getElementById('locationType').value;
        const locationLink = document.getElementById('locationLink').value;
        
        const data = {
            locationName,
            locationType,
            locationLink
        };
        
        if (locationId) {
            // Update existing location
            updateLocation(locationId, data);
        } else {
            // Add new location
            addLocation(data);
        }
    });
    
    // Add a new location
    function addLocation(data) {
        fetch('/api/nearby-locations', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to add location');
            }
            return response.json();
        })
        .then(result => {
            locationMessage.textContent = 'Location added successfully!';
            locationMessage.className = 'success';
            
            // Reset form after 1 second and reload locations
            setTimeout(() => {
                locationModal.style.display = 'none';
                locationForm.reset();
                loadLocations();
            }, 1000);
        })
        .catch(error => {
            console.error('Error:', error);
            locationMessage.textContent = 'Failed to add location. Please try again.';
            locationMessage.className = 'error';
        });
    }
    
    // Update an existing location
    function updateLocation(locationId, data) {
        fetch(`/api/nearby-locations/${locationId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to update location');
            }
            return response.json();
        })
        .then(result => {
            locationMessage.textContent = 'Location updated successfully!';
            locationMessage.className = 'success';
            
            // Close modal after 1 second and reload locations
            setTimeout(() => {
                locationModal.style.display = 'none';
                loadLocations();
            }, 1000);
        })
        .catch(error => {
            console.error('Error:', error);
            locationMessage.textContent = 'Failed to update location. Please try again.';
            locationMessage.className = 'error';
        });
    }
    
    // Delete a location
    function deleteLocation(locationId) {
        fetch(`/api/nearby-locations/${locationId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to delete location');
            }
            return response.json();
        })
        .then(result => {
            alert('Location deleted successfully!');
            loadLocations();
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Failed to delete location. Please try again.');
        });
    }
    
    // Load locations when the tab is clicked
    document.querySelector('.tab[data-tab="locations"]').addEventListener('click', function() {
        loadLocations();
    });
    
    // Load feedback data
    function loadFeedback() {
        feedbackTableBody.innerHTML = '<tr><td colspan="7" class="loading-data">Loading feedback data...</td></tr>';
        
        fetch('/api/admin/feedback')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch feedback data');
                }
                return response.json();
            })
            .then(data => {
                feedbackData = data;
                displayFeedbackData();
            })
            .catch(error => {
                console.error('Error:', error);
                feedbackTableBody.innerHTML = '<tr><td colspan="7" class="loading-data">Error loading feedback data. Please try again.</td></tr>';
            });
    }
    
    // Display feedback data
    function displayFeedbackData() {
        // Apply filters and search
        let filteredData = feedbackData;
        
        // Apply search filter if any
        if (feedbackSearchQuery) {
            filteredData = filteredData.filter(feedback => {
                const studentName = feedback.is_anonymous ? 'Anonymous' : `${feedback.first_name} ${feedback.last_name}`;
                const studentId = feedback.student_id.toString();
                const message = feedback.message.toLowerCase();
                
                return studentName.toLowerCase().includes(feedbackSearchQuery) ||
                       studentId.includes(feedbackSearchQuery) ||
                       message.includes(feedbackSearchQuery);
            });
        }
        
        // Apply category filter
        if (feedbackCategoryFilter) {
            filteredData = filteredData.filter(feedback => feedback.category === feedbackCategoryFilter);
        }
        
        // Apply rating filter
        if (feedbackRatingFilter) {
            filteredData = filteredData.filter(feedback => feedback.rating === parseInt(feedbackRatingFilter));
        }
        
        // Apply status filter
        if (feedbackStatusFilter) {
            filteredData = filteredData.filter(feedback => feedback.status === feedbackStatusFilter);
        }
        
        // Clear existing content
        feedbackTableBody.innerHTML = '';
        
        // Display feedback or no data message
        if (filteredData.length === 0) {
            feedbackTableBody.innerHTML = '<tr><td colspan="7" class="loading-data">No feedback data matching the selected filters</td></tr>';
            return;
        }
        
        // Format category names for display
        const formatCategory = {
            'hostel_facilities': 'Hostel Facilities',
            'food_quality': 'Food Quality',
            'staff_behavior': 'Staff Behavior',
            'cleanliness': 'Cleanliness',
            'safety': 'Safety & Security',
            'overall': 'Overall Experience',
            'other': 'Other'
        };
        
        let html = '';
        
        filteredData.forEach(feedback => {
            const date = new Date(feedback.created_at).toLocaleString();
            const stars = '★'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating);
            const studentName = feedback.is_anonymous ? 'Anonymous' : `${feedback.first_name} ${feedback.last_name}`;
            
            html += `
                <tr>
                    <td>${feedback.id}</td>
                    <td>${studentName} ${!feedback.is_anonymous ? `(ID: ${feedback.student_id})` : ''}</td>
                    <td>${formatCategory[feedback.category]}</td>
                    <td>${stars} (${feedback.rating}/5)</td>
                    <td>${date}</td>
                    <td><span class="status-badge status-${feedback.status}">${feedback.status}</span></td>
                    <td>
                        <div class="actions">
                            <button class="action-btn view-feedback-btn" data-id="${feedback.id}">View</button>
                            <button class="action-btn respond-feedback-btn" data-id="${feedback.id}">Respond</button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        feedbackTableBody.innerHTML = html;
        
        // Add event listeners to buttons
        document.querySelectorAll('.view-feedback-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const feedbackId = this.getAttribute('data-id');
                viewFeedbackDetails(feedbackId);
            });
        });
        
        document.querySelectorAll('.respond-feedback-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const feedbackId = this.getAttribute('data-id');
                openFeedbackResponseModal(feedbackId);
            });
        });
    }
    
    // View feedback details
    function viewFeedbackDetails(feedbackId) {
        const feedback = feedbackData.find(f => f.id == feedbackId);
        
        if (!feedback) {
            alert('Feedback not found');
            return;
        }
        
        // Format category for display
        const formatCategory = {
            'hostel_facilities': 'Hostel Facilities',
            'food_quality': 'Food Quality',
            'staff_behavior': 'Staff Behavior',
            'cleanliness': 'Cleanliness',
            'safety': 'Safety & Security',
            'overall': 'Overall Experience',
            'other': 'Other'
        };
        
        const stars = '★'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating);
        const studentName = feedback.is_anonymous ? 'Anonymous' : `${feedback.first_name} ${feedback.last_name}`;
        
        // Create a simple alert with feedback details
        alert(`
            Feedback Details:
            
            ID: ${feedback.id}
            Student: ${studentName} ${!feedback.is_anonymous ? `(ID: ${feedback.student_id})` : ''}
            Category: ${formatCategory[feedback.category]}
            Rating: ${stars} (${feedback.rating}/5)
            Comments: ${feedback.comments}
            Status: ${feedback.status}
            Submitted: ${new Date(feedback.created_at).toLocaleString()}
            
            ${feedback.admin_response ? `Admin Response: ${feedback.admin_response}` : 'No response yet'}
        `);
    }
    
    // Open feedback response modal
    function openFeedbackResponseModal(feedbackId) {
        const feedback = feedbackData.find(f => f.id == feedbackId);
        
        if (!feedback) {
            alert('Feedback not found');
            return;
        }
        
        // Format category for display
        const formatCategory = {
            'hostel_facilities': 'Hostel Facilities',
            'food_quality': 'Food Quality',
            'staff_behavior': 'Staff Behavior',
            'cleanliness': 'Cleanliness',
            'safety': 'Safety & Security',
            'overall': 'Overall Experience',
            'other': 'Other'
        };
        
        const stars = '★'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating);
        const studentName = feedback.is_anonymous ? 'Anonymous' : `${feedback.first_name} ${feedback.last_name}`;
        
        // Fill feedback details
        feedbackDetailsDiv.innerHTML = `
            <div class="feedback-info">
                <p><strong>ID:</strong> ${feedback.id}</p>
                <p><strong>Student:</strong> ${studentName} ${!feedback.is_anonymous ? `(ID: ${feedback.student_id})` : ''}</p>
                <p><strong>Category:</strong> ${formatCategory[feedback.category]}</p>
                <p><strong>Rating:</strong> ${stars} (${feedback.rating}/5)</p>
                <p><strong>Comments:</strong> ${feedback.comments}</p>
                <p><strong>Current Status:</strong> ${feedback.status}</p>
                <p><strong>Submitted:</strong> ${new Date(feedback.created_at).toLocaleString()}</p>
            </div>
        `;
        
        // Set form values
        feedbackIdInput.value = feedback.id;
        feedbackStatusSelect.value = feedback.status;
        feedbackAdminResponseTextarea.value = feedback.admin_response || '';
        
        // Show modal
        feedbackModal.style.display = 'block';
    }
    
    // Close feedback modal
    function closeFeedbackModal() {
        feedbackModal.style.display = 'none';
        feedbackResponseMessageDiv.textContent = '';
        feedbackResponseMessageDiv.className = '';
    }
    
    // Submit feedback response
    function submitFeedbackResponse() {
        const feedbackId = feedbackIdInput.value;
        const status = feedbackStatusSelect.value;
        const adminResponse = feedbackAdminResponseTextarea.value.trim();
        
        if (!adminResponse) {
            showFeedbackResponseMessage('Please enter a response', 'error');
            return;
        }
        
        // Prepare data for submission
        const data = JSON.stringify({
            feedbackId,
            status,
            adminResponse
        });
        
        fetch('/api/admin/respond-feedback', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: data
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to submit response');
            }
            return response.json();
        })
        .then(result => {
            showFeedbackResponseMessage('Response submitted successfully!', 'success');
            
            // Reload feedback data after submission
            setTimeout(() => {
                closeFeedbackModal();
                loadFeedback();
            }, 1500);
        })
        .catch(error => {
            console.error('Error:', error);
            showFeedbackResponseMessage('Failed to submit response. Please try again.', 'error');
        });
    }
    
    // Show feedback response message
    function showFeedbackResponseMessage(message, type) {
        feedbackResponseMessageDiv.textContent = message;
        feedbackResponseMessageDiv.className = type;
    }

    // Load notices data
    function loadNotices() {
        noticesTableBody.innerHTML = '<tr><td colspan="6" class="loading-data">Loading notices data...</td></tr>';
        
        fetch('/api/admin/notices')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch notices data');
                }
                return response.json();
            })
            .then(data => {
                noticesData = data;
                displayNoticesData();
            })
            .catch(error => {
                console.error('Error:', error);
                noticesTableBody.innerHTML = '<tr><td colspan="6" class="loading-data">Error loading notices data. Please try again.</td></tr>';
            });
    }

    // Display notices data
    function displayNoticesData() {
        // Apply filters and search
        let filteredData = noticesData;
        
        // Apply search filter if any
        if (noticeSearchQuery) {
            filteredData = filteredData.filter(notice => {
                const title = notice.title.toLowerCase();
                const content = notice.content.toLowerCase();
                
                return title.includes(noticeSearchQuery) || 
                       content.includes(noticeSearchQuery);
            });
        }
        
        // Apply status filter
        if (noticeStatusFilter) {
            console.log("Filtering by status:", noticeStatusFilter);
            // Convert noticeStatusFilter to boolean for comparison
            const isActiveFilter = noticeStatusFilter === '1';
            
            filteredData = filteredData.filter(notice => {
                // Ensure is_active is treated as boolean
                const noticeIsActive = notice.is_active === 1 || notice.is_active === true;
                console.log(`Notice ID ${notice.id}: isActive=${noticeIsActive}, DB value=${notice.is_active}`);
                return noticeIsActive === isActiveFilter;
            });
        }
        
        // Clear existing content
        noticesTableBody.innerHTML = '';
        
        // Display notices or no data message
        if (filteredData.length === 0) {
            noticesTableBody.innerHTML = '<tr><td colspan="6" class="loading-data">No notices found matching your criteria.</td></tr>';
            return;
        }
        
        let html = '';
        
        filteredData.forEach(notice => {
            const date = new Date(notice.created_at).toLocaleString();
            const hasImage = notice.image_path ? 'Yes' : 'No';
            // Ensure is_active is treated as boolean
            const isActive = notice.is_active === 1 || notice.is_active === true;
            const statusClass = isActive ? 'status-resolved' : 'status-rejected';
            const statusText = isActive ? 'Active' : 'Inactive';
            
            html += `
                <tr>
                    <td>${notice.id}</td>
                    <td>${notice.title}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>${hasImage}</td>
                    <td>${date}</td>
                    <td>
                        <div class="actions">
                            <button class="action-btn view-notice-btn" data-id="${notice.id}">View</button>
                            <button class="action-btn edit-notice-btn" data-id="${notice.id}">Edit</button>
                            <button class="action-btn delete-notice-btn" data-id="${notice.id}">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        });
        
        noticesTableBody.innerHTML = html;
        
        // Add event listeners to action buttons
        document.querySelectorAll('.view-notice-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const noticeId = this.getAttribute('data-id');
                viewNoticeDetails(noticeId);
            });
        });
        
        document.querySelectorAll('.edit-notice-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const noticeId = this.getAttribute('data-id');
                openEditNoticeModal(noticeId);
            });
        });
        
        document.querySelectorAll('.delete-notice-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const noticeId = this.getAttribute('data-id');
                if (confirm('Are you sure you want to delete this notice? This action cannot be undone.')) {
                    deleteNotice(noticeId);
                }
            });
        });
    }

    // View notice details
    function viewNoticeDetails(noticeId) {
        const notice = noticesData.find(n => n.id == noticeId);
        
        if (!notice) {
            alert('Notice not found');
            return;
        }
        
        // Ensure is_active is treated as boolean
        const isActive = notice.is_active === 1 || notice.is_active === true;
        
        // Create a simple alert with notice details
        let message = `
            Notice Details:
            
            ID: ${notice.id}
            Title: ${notice.title}
            Content: ${notice.content}
            Status: ${isActive ? 'Active' : 'Inactive'}
            Created: ${new Date(notice.created_at).toLocaleString()}
        `;
        
        if (notice.image_path) {
            message += `\nImage Path: ${notice.image_path}`;
        }
        
        alert(message);
    }

    // Function to open notice modal for new notice
    function openNoticeModal() {
        // Reset form
        document.getElementById('noticeForm').reset();
        document.getElementById('editNoticeId').value = '';
        
        // Reset image section
        const currentImageContainer = document.getElementById('currentImageContainer');
        const currentImage = document.getElementById('currentImage');
        const removeImageBtn = document.getElementById('removeImageBtn');
        
        currentImageContainer.style.display = 'none';
        currentImage.src = '';
        if (removeImageBtn) removeImageBtn.style.display = 'none';
        
        // Set modal title
        const modalTitle = document.getElementById('noticeModalTitle');
        if (modalTitle) modalTitle.textContent = 'Add New Notice';
        
        // Show modal
        const noticeModal = document.getElementById('noticeModal');
        noticeModal.style.display = 'block';
    }

    // Function to close notice modal
    function closeNoticeModal() {
        const noticeModal = document.getElementById('noticeModal');
        noticeModal.style.display = 'none';
    }

    // Function to submit a notice (new or edit)
    function submitNotice() {
        // Get form data
        const title = document.getElementById('noticeTitle').value;
        const content = document.getElementById('noticeContent').value;
        const status = document.getElementById('noticeStatus').value;
        const imageFile = document.getElementById('noticeImage').files[0];
        const editId = document.getElementById('editNoticeId').value;
        
        // Validate form data
        if (!title || !content) {
            alert('Please fill in all required fields');
            return;
        }
        
        // Show loading message
        const saveButton = document.getElementById('saveNoticeBtn');
        const originalText = saveButton.textContent;
        saveButton.textContent = "Saving...";
        saveButton.disabled = true;
        
        // Create form data
        const formData = new FormData();
        formData.append('title', title);
        formData.append('content', content);
        formData.append('is_active', status);
        
        // Add image if selected
        if (imageFile) {
            formData.append('image', imageFile);
        }
        
        // Set request URL and method based on whether we're editing or creating
        const url = editId ? `/api/admin/notices/${editId}` : '/api/admin/notices';
        const method = editId ? 'PUT' : 'POST';
        
        // Send request
        fetch(url, {
            method: method,
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Notice submitted successfully:', data);
            
            // Reset form
            document.getElementById('noticeForm').reset();
            document.getElementById('editNoticeId').value = '';
            saveButton.textContent = originalText;
            saveButton.disabled = false;
            
            // Close modal
            closeNoticeModal();
            
            // Reload notices
            loadNotices();
            
            // Show success message
            alert(`Notice ${editId ? 'updated' : 'created'} successfully!`);
        })
        .catch(error => {
            console.error('Error submitting notice:', error);
            saveButton.textContent = originalText;
            saveButton.disabled = false;
            
            alert(`Failed to ${editId ? 'update' : 'create'} notice. Please try again.`);
        });
    }

    // Function to delete a notice
    function deleteNotice(noticeId) {
        // Confirm deletion
        if (!confirm('Are you sure you want to delete this notice?')) {
            return;
        }
        
        // Send deletion request
        fetch(`/api/admin/notices/${noticeId}`, {
            method: 'DELETE'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            console.log('Notice deleted successfully:', data);
            
            // Reload notices
            loadNotices();
            
            // Show success message
            alert('Notice deleted successfully!');
        })
        .catch(error => {
            console.error('Error deleting notice:', error);
            alert('Failed to delete notice. Please try again.');
        });
    }

    // Function to open edit notice modal
    function openEditNoticeModal(noticeId) {
        // Get notice data
        fetch(`/api/admin/notices/${noticeId}`)
            .then(response => response.json())
            .then(notice => {
                // Fill form with notice data
                document.getElementById('noticeTitle').value = notice.title;
                document.getElementById('noticeContent').value = notice.content;
                document.getElementById('noticeStatus').value = notice.is_active ? '1' : '0';
                document.getElementById('editNoticeId').value = notice.id;
                
                // Display current image if it exists
                const currentImageContainer = document.getElementById('currentImageContainer');
                const currentImage = document.getElementById('currentImage');
                const removeImageBtn = document.getElementById('removeImageBtn');
                
                if (notice.image_path) {
                    currentImage.src = notice.image_path;
                    currentImageContainer.style.display = 'block';
                    
                    // Show remove button
                    if (removeImageBtn) {
                        removeImageBtn.style.display = 'block';
                        removeImageBtn.onclick = function() {
                            currentImage.src = '';
                            currentImageContainer.style.display = 'none';
                            this.style.display = 'none';
                            
                            // Add a flag to indicate image should be removed
                            const imageField = document.createElement('input');
                            imageField.type = 'hidden';
                            imageField.name = 'removeImage';
                            imageField.value = 'true';
                            document.getElementById('noticeForm').appendChild(imageField);
                        };
                    }
                } else {
                    currentImageContainer.style.display = 'none';
                    if (removeImageBtn) removeImageBtn.style.display = 'none';
                }
                
                // Reset the file input
                document.getElementById('noticeImage').value = '';
                
                // Set modal title
                const modalTitle = document.getElementById('noticeModalTitle');
                if (modalTitle) modalTitle.textContent = 'Edit Notice';
                
                // Show modal
                const noticeModal = document.getElementById('noticeModal');
                noticeModal.style.display = 'block';
            })
            .catch(error => {
                console.error('Error fetching notice:', error);
                alert('Failed to load notice details. Please try again.');
            });
    }

    // Notice image input change event handler
    function setupNoticeImagePreview() {
        const noticeImageInput = document.getElementById('noticeImage');
        if (noticeImageInput) {
            noticeImageInput.addEventListener('change', function() {
                if (this.files && this.files[0]) {
                    const file = this.files[0];
                    
                    // Validate file type
                    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
                    if (!validTypes.includes(file.type)) {
                        alert('Please upload a valid image file (JPEG, PNG, GIF, WebP)');
                        this.value = '';
                        return;
                    }
                    
                    // Validate file size (max 5MB)
                    if (file.size > 5 * 1024 * 1024) {
                        alert('File size must be less than 5MB');
                        this.value = '';
                        return;
                    }
                    
                    // Show image preview
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const currentImage = document.getElementById('currentImage');
                        const currentImageContainer = document.getElementById('currentImageContainer');
                        
                        currentImage.src = e.target.result;
                        currentImageContainer.style.display = 'block';
                        
                        // Remove any previous "removeImage" flag
                        const removeImageFlag = document.querySelector('input[name="removeImage"]');
                        if (removeImageFlag) removeImageFlag.remove();
                        
                        // Hide remove button since we're replacing the image
                        const removeImageBtn = document.getElementById('removeImageBtn');
                        if (removeImageBtn) removeImageBtn.style.display = 'none';
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    }
});