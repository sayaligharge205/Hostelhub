document.addEventListener('DOMContentLoaded', function() {
    const userNameElement = document.getElementById('userName');
    const profileBtn = document.getElementById('profileBtn');
    const profileSection = document.getElementById('profileSection');
    const closeProfileBtn = document.getElementById('closeProfileBtn');
    const profileDetails = document.querySelector('.profile-details');
    const loadingElement = document.querySelector('.loading');
    const entryExitCard = document.getElementById('entryExitCard');
    const complaintsCard = document.getElementById('complaintsCard');
    
    let overlay;
    let studentDetails = null;
    
    // Fetch user data from API
    fetch('/api/user')
        .then(response => {
            if (!response.ok) {
                throw new Error('Not logged in');
            }
            return response.json();
        })
        .then(userData => {
            // Display user name
            userNameElement.textContent = `${userData.firstName} ${userData.lastName}`;
        })
        .catch(error => {
            console.error('Error:', error);
            window.location.href = '/login.html'; // Redirect to login if not authenticated
        });
    
    // Profile button click handler
    profileBtn.addEventListener('click', function() {
        openProfileSection();
        if (!studentDetails) {
            fetchStudentDetails();
        } else {
            displayStudentDetails(studentDetails);
        }
    });
    
    // Close profile button click handler
    closeProfileBtn.addEventListener('click', closeProfileSection);
    
    // Card click handlers
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('click', function() {
            const cardTitle = this.querySelector('h4').textContent;
            if (cardTitle === 'Profile') {
                openProfileSection();
                if (!studentDetails) {
                    fetchStudentDetails();
                } else {
                    displayStudentDetails(studentDetails);
                }
            } else if (cardTitle === 'Entry/Exit') {
                window.location.href = '/qr-code.html';
            } else if (cardTitle === 'Complaints') {
                window.location.href = '/complaints.html';
            } else if (cardTitle === 'Roommate Finder') {
                window.location.href = '/roommate-finder.html';
            } else if (cardTitle === 'Feedback') {
                window.location.href = '/feedback.html';
            } else if (cardTitle === 'Notice Board') {
                window.location.href = '/notices.html';
            } else {
                alert(`${cardTitle} functionality coming soon!`);
            }
        });
    });
    
    // Specific card event listeners
    if (entryExitCard) {
        entryExitCard.addEventListener('click', function() {
            window.location.href = '/qr-code.html';
        });
    }
    
    if (complaintsCard) {
        complaintsCard.addEventListener('click', function() {
            window.location.href = '/complaints.html';
        });
    }
    
    // Feedback card event listener
    const feedbackCard = document.getElementById('feedbackCard');
    if (feedbackCard) {
        feedbackCard.addEventListener('click', function() {
            window.location.href = '/feedback.html';
        });
    }
    
    // Nearby Locations Functionality
    const locationSelect = document.getElementById('locationSelect');
    const openLocationBtn = document.getElementById('openLocationBtn');
    
    // Load nearby locations for dropdown
    function loadNearbyLocations() {
        fetch('/api/nearby-locations')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch nearby locations');
                }
                return response.json();
            })
            .then(locations => {
                populateLocationsDropdown(locations);
            })
            .catch(error => {
                console.error('Error:', error);
                locationSelect.innerHTML = '<option value="">Error loading locations</option>';
            });
    }
    
    // Populate the locations dropdown
    function populateLocationsDropdown(locations) {
        if (locations.length === 0) {
            locationSelect.innerHTML = '<option value="">No nearby locations available</option>';
            return;
        }
        
        // Group locations by type
        const groupedLocations = {};
        locations.forEach(location => {
            if (!groupedLocations[location.location_type]) {
                groupedLocations[location.location_type] = [];
            }
            groupedLocations[location.location_type].push(location);
        });
        
        let html = '<option value="">Select a nearby location...</option>';
        
        // Create option groups by location type
        for (const type in groupedLocations) {
            // Format the type for display
            const formattedType = formatLocationType(type);
            
            html += `<optgroup label="${formattedType}">`;
            
            groupedLocations[type].forEach(location => {
                html += `<option value="${location.map_link}">${location.location_name}</option>`;
            });
            
            html += '</optgroup>';
        }
        
        locationSelect.innerHTML = html;
    }
    
    // Format location type for display
    function formatLocationType(type) {
        const typeMap = {
            'hospital': 'Hospitals',
            'cafe': 'Cafes',
            'restaurant': 'Restaurants',
            'medical': 'Medical Stores',
            'market': 'Markets/Bazaars',
            'laundry': 'Laundry Services',
            'library': 'Libraries',
            'gym': 'Gyms',
            'park': 'Parks',
            'other': 'Other Locations'
        };
        
        return typeMap[type] || type;
    }
    
    // Handle location selection
    locationSelect.addEventListener('change', function() {
        const selectedLink = this.value;
        
        if (selectedLink) {
            openLocationBtn.removeAttribute('disabled');
        } else {
            openLocationBtn.setAttribute('disabled', 'disabled');
        }
    });
    
    // Handle open location button click
    openLocationBtn.addEventListener('click', function() {
        const selectedLink = locationSelect.value;
        
        if (selectedLink) {
            window.open(selectedLink, '_blank');
        }
    });
    
    // Load nearby locations on page load
    loadNearbyLocations();
    
    // Function to fetch student details
    function fetchStudentDetails() {
        loadingElement.style.display = 'block';
        profileDetails.style.display = 'none';
        
        fetch('/api/student-details')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch student details');
                }
                return response.json();
            })
            .then(data => {
                studentDetails = data;
                displayStudentDetails(data);
            })
            .catch(error => {
                console.error('Error:', error);
                loadingElement.textContent = 'Error loading student details. Please try again.';
            });
    }
    
    // Function to display student details
    function displayStudentDetails(data) {
        loadingElement.style.display = 'none';
        profileDetails.style.display = 'grid';
        profileDetails.innerHTML = '';
        
        // Define fields to display and their labels
        const fields = [
            { key: 'id', label: 'Student ID' },
            { key: 'first_name', label: 'First Name' },
            { key: 'last_name', label: 'Last Name' },
            { key: 'email', label: 'Email' },
            { key: 'phone_number', label: 'Phone Number' },
            { key: 'gr_number', label: 'GR Number' },
            { key: 'course', label: 'Course' },
            { key: 'branch', label: 'Branch' },
            { key: 'year', label: 'Year' },
            { key: 'parent_name', label: 'Parent Name' },
            { key: 'parent_phone', label: 'Parent Phone' },
            { key: 'parent_email', label: 'Parent Email' },
            { key: 'blood_group', label: 'Blood Group' },
            { key: 'permanent_address', label: 'Permanent Address' },
            { key: 'username', label: 'Username' },
            { key: 'created_at', label: 'Registration Date' }
        ];
        
        // Create detail elements
        fields.forEach(field => {
            if (data[field.key] !== undefined) {
                const detailItem = document.createElement('div');
                detailItem.className = 'detail-item';
                
                const label = document.createElement('div');
                label.className = 'detail-label';
                label.textContent = field.label;
                
                const value = document.createElement('div');
                value.className = 'detail-value';
                
                // Format date for created_at
                if (field.key === 'created_at' && data[field.key]) {
                    const date = new Date(data[field.key]);
                    value.textContent = date.toLocaleString();
                } else {
                    value.textContent = data[field.key] || 'Not provided';
                }
                
                detailItem.appendChild(label);
                detailItem.appendChild(value);
                profileDetails.appendChild(detailItem);
            }
        });
    }
    
    // Function to open profile section
    function openProfileSection() {
        // Create overlay if it doesn't exist
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.className = 'overlay';
            overlay.addEventListener('click', closeProfileSection);
            document.body.appendChild(overlay);
        }
        
        overlay.style.display = 'block';
        profileSection.classList.remove('hidden');
    }
    
    // Function to close profile section
    function closeProfileSection() {
        profileSection.classList.add('hidden');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }
}); 