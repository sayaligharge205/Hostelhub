document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const userNameElement = document.getElementById('userName');
    const preferencesContentDiv = document.getElementById('preferencesContent');
    const preferenceFormDiv = document.getElementById('preferenceForm');
    const preferenceDisplayDiv = document.getElementById('preferenceDisplay');
    const preferenceStatusDiv = document.getElementById('preferenceStatus');
    const roommatePreferenceForm = document.getElementById('roommatePreferenceForm');
    const editPreferencesBtn = document.getElementById('editPreferences');
    const closePreferencesBtn = document.getElementById('closePreferencesBtn');
    const showPreferencesBtn = document.getElementById('showPreferencesBtn');
    const searchRoommatesBtn = document.getElementById('searchRoommates');
    const clearFiltersBtn = document.getElementById('clearFilters');
    const searchResultsDiv = document.getElementById('searchResults');
    const messageDiv = document.getElementById('message');
    const profileSection = document.querySelector('.profile-section');
    
    // State
    let userId = null;
    let userPreferences = null;
    let allRoommates = [];
    
    // Fetch user data and check authentication
    fetch('/api/user')
        .then(response => {
            if (!response.ok) {
                throw new Error('Not logged in');
            }
            return response.json();
        })
        .then(userData => {
            userId = userData.userId;
            userNameElement.textContent = `${userData.firstName} ${userData.lastName}`;
            
            // After getting user data, load preferences
            loadUserPreferences();
        })
        .catch(error => {
            console.error('Error:', error);
            window.location.href = '/login.html'; // Redirect to login if not authenticated
        });
    
    // Load user preferences
    function loadUserPreferences() {
        fetch('/api/roommate-preferences')
            .then(response => {
                if (!response.ok) {
                    if (response.status === 404) {
                        // User doesn't have preferences yet, show form
                        showPreferenceForm();
                        return null;
                    }
                    throw new Error('Failed to fetch preferences');
                }
                return response.json();
            })
            .then(preferences => {
                if (preferences) {
                    userPreferences = preferences;
                    displayUserPreferences(preferences);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showMessage('Failed to load preferences. Please try again.', 'error');
            });
    }
    
    // Load all potential roommates for search
    function loadAllRoommates() {
        if (!userPreferences) {
            showMessage('Please save your preferences first before searching for roommates.', 'error');
            return Promise.reject('No preferences saved');
        }
        
        return fetch('/api/roommate-search')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch roommates');
                }
                return response.json();
            })
            .then(roommates => {
                allRoommates = roommates;
                return roommates;
            });
    }
    
    // Show preference form for new input
    function showPreferenceForm() {
        preferencesContentDiv.style.display = 'none';
        preferenceFormDiv.style.display = 'block';
        preferenceDisplayDiv.style.display = 'none';
        
        if (userPreferences) {
            // Pre-fill form with existing preferences
            document.getElementById('sleepTime').value = userPreferences.sleep_time;
            document.getElementById('wakeTime').value = userPreferences.wake_time;
            document.getElementById('cleanliness').value = userPreferences.cleanliness;
            document.getElementById('studyHabits').value = userPreferences.study_habits;
            document.getElementById('hobbies').value = userPreferences.hobbies;
            document.getElementById('foodPreferences').value = userPreferences.food_preferences || '';
            document.getElementById('guestsComfort').value = userPreferences.guests_comfort;
            document.getElementById('isLookingForRoommate').checked = userPreferences.is_looking_for_roommate;
            document.getElementById('bio').value = userPreferences.bio || '';
        }
    }
    
    // Display user preferences
    function displayUserPreferences(preferences) {
        preferencesContentDiv.style.display = 'none';
        preferenceFormDiv.style.display = 'none';
        preferenceDisplayDiv.style.display = 'block';
        
        const preferenceDisplay = preferenceDisplayDiv.querySelector('.preference-display');
        
        // Format values for display
        const formatSleepTime = {
            'early': 'Early (before 10 PM)',
            'late': 'Late (after midnight)',
            'varies': 'Varies'
        };
        
        const formatWakeTime = {
            'early': 'Early (before 7 AM)',
            'late': 'Late (after 9 AM)',
            'varies': 'Varies'
        };
        
        const formatCleanliness = {
            'very_neat': 'Very neat',
            'neat': 'Neat',
            'moderate': 'Moderate',
            'messy': 'Messy'
        };
        
        const formatStudyHabits = {
            'quiet': 'In complete silence',
            'with_music': 'With music/background noise',
            'group_study': 'In group settings',
            'varies': 'Varies depending on subject'
        };
        
        const formatGuestsComfort = {
            'often': 'Often',
            'sometimes': 'Sometimes',
            'rarely': 'Rarely'
        };
        
        // Create a display of preferences
        let html = '<div class="preference-display-grid">';
        
        // Create sections
        const sections = [
            {
                title: 'Sleep & Wake Preferences',
                items: [
                    { label: 'Sleep Time', value: formatSleepTime[preferences.sleep_time] },
                    { label: 'Wake Time', value: formatWakeTime[preferences.wake_time] }
                ]
            },
            {
                title: 'Cleanliness & Study',
                items: [
                    { label: 'Cleanliness', value: formatCleanliness[preferences.cleanliness] },
                    { label: 'Study Habits', value: formatStudyHabits[preferences.study_habits] }
                ]
            },
            {
                title: 'Lifestyle',
                items: [
                    { label: 'Guest Frequency', value: formatGuestsComfort[preferences.guests_comfort] }
                ]
            }
        ];
        
        sections.forEach(section => {
            html += `<div class="preference-section">
                <h3>${section.title}</h3>
                <div class="preference-items">`;
            
            section.items.forEach(item => {
                html += `<div class="preference-item">
                    <div class="preference-label">${item.label}:</div>
                    <div class="preference-value">${item.value}</div>
                </div>`;
            });
            
            html += `</div></div>`;
        });
        
        // Hobbies section
        const hobbies = preferences.hobbies.split(',').map(hobby => hobby.trim());
        html += `<div class="preference-section full-width">
            <h3>Hobbies & Interests</h3>
            <div class="tag-container">`;
        
        hobbies.forEach(hobby => {
            html += `<span class="tag">${hobby}</span>`;
        });
        
        html += `</div></div>`;
        
        // Food preferences if any
        if (preferences.food_preferences) {
            html += `<div class="preference-section full-width">
                <h3>Food Preferences</h3>
                <div>${preferences.food_preferences}</div>
            </div>`;
        }
        
        // Bio if any
        if (preferences.bio) {
            html += `<div class="preference-section full-width">
                <h3>About Me</h3>
                <div>${preferences.bio}</div>
            </div>`;
        }
        
        html += '</div>';
        
        preferenceDisplay.innerHTML = html;
        
        // Update status badge
        preferenceStatusDiv.innerHTML = preferences.is_looking_for_roommate ? 
            '<span class="status-badge">Actively Looking</span>' : 
            '<span class="status-badge" style="background-color: #f8d7da; color: #721c24;">Not Looking</span>';
    }
    
    // Handle preference form submission
    roommatePreferenceForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const sleepTime = document.getElementById('sleepTime').value;
        const wakeTime = document.getElementById('wakeTime').value;
        const cleanliness = document.getElementById('cleanliness').value;
        const studyHabits = document.getElementById('studyHabits').value;
        const hobbies = document.getElementById('hobbies').value;
        const foodPreferences = document.getElementById('foodPreferences').value;
        const guestsComfort = document.getElementById('guestsComfort').value;
        const isLookingForRoommate = document.getElementById('isLookingForRoommate').checked;
        const bio = document.getElementById('bio').value;
        
        // Prepare data for submission
        const data = {
            sleepTime,
            wakeTime,
            cleanliness,
            studyHabits,
            hobbies,
            foodPreferences,
            guestsComfort,
            isLookingForRoommate,
            bio
        };
        
        // Convert to JSON string
        const jsonData = JSON.stringify(data);
        
        fetch('/api/roommate-preferences', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: jsonData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to save preferences');
            }
            return response.json();
        })
        .then(result => {
            userPreferences = result;
            showMessage('Preferences saved successfully!', 'success');
            displayUserPreferences(result);
            
            // Load roommates after saving preferences
            return loadAllRoommates();
        })
        .then(() => {
            // Auto-search after saving preferences
            searchRoommates();
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('Failed to save preferences. Please try again.', 'error');
        });
    });
    
    // Edit preferences button handler
    editPreferencesBtn.addEventListener('click', function() {
        showPreferenceForm();
    });
    
    // Close preferences button click handler
    closePreferencesBtn.addEventListener('click', function() {
        profileSection.style.display = 'none';
    });
    
    // Show preferences button click handler
    showPreferencesBtn.addEventListener('click', function() {
        profileSection.style.display = 'block';
    });
    
    // Search roommates button handler
    searchRoommatesBtn.addEventListener('click', function() {
        if (!userPreferences) {
            showMessage('Please save your preferences first before searching for roommates.', 'error');
            return;
        }
        
        loadAllRoommates()
            .then(() => {
                searchRoommates();
            })
            .catch(error => {
                console.error('Error:', error);
            });
    });
    
    // Clear filters button handler
    clearFiltersBtn.addEventListener('click', function() {
        document.getElementById('filterSleepTime').value = '';
        document.getElementById('filterCleanliness').value = '';
        document.getElementById('filterHobbies').value = '';
        document.getElementById('filterStudyHabits').value = '';
        document.getElementById('filterActiveOnly').checked = true;
        
        // Re-search with cleared filters
        if (allRoommates.length > 0) {
            searchRoommates();
        }
    });
    
    // Function to search roommates based on filters
    function searchRoommates() {
        const filterSleepTime = document.getElementById('filterSleepTime').value;
        const filterCleanliness = document.getElementById('filterCleanliness').value;
        const filterHobbies = document.getElementById('filterHobbies').value.trim();
        const filterStudyHabits = document.getElementById('filterStudyHabits').value;
        const filterActiveOnly = document.getElementById('filterActiveOnly').checked;
        
        // Filter roommates based on criteria
        let filteredRoommates = allRoommates.filter(roommate => {
            // Skip current user
            if (roommate.student_id === userId) {
                return false;
            }
            
            // Filter by active status if selected
            if (filterActiveOnly && !roommate.is_looking_for_roommate) {
                return false;
            }
            
            // Filter by sleep time if specified
            if (filterSleepTime && roommate.sleep_time !== filterSleepTime) {
                return false;
            }
            
            // Filter by cleanliness if specified
            if (filterCleanliness && roommate.cleanliness !== filterCleanliness) {
                return false;
            }
            
            // Filter by study habits if specified
            if (filterStudyHabits && roommate.study_habits !== filterStudyHabits) {
                return false;
            }
            
            // Filter by hobbies if specified
            if (filterHobbies) {
                const filterHobbiesList = filterHobbies.toLowerCase().split(',').map(h => h.trim());
                const roommateHobbiesList = roommate.hobbies.toLowerCase().split(',').map(h => h.trim());
                
                // Check if at least one hobby matches
                const hasMatchingHobby = filterHobbiesList.some(hobby => 
                    roommateHobbiesList.includes(hobby)
                );
                
                if (!hasMatchingHobby) {
                    return false;
                }
            }
            
            return true;
        });
        
        // Calculate compatibility score
        filteredRoommates = filteredRoommates.map(roommate => {
            const compatibilityScore = calculateCompatibility(userPreferences, roommate);
            return {
                ...roommate,
                compatibilityScore
            };
        });
        
        // Sort by compatibility score (descending)
        filteredRoommates.sort((a, b) => b.compatibilityScore - a.compatibilityScore);
        
        // Display results
        displaySearchResults(filteredRoommates);
    }
    
    // Calculate compatibility score between two preference sets
    function calculateCompatibility(userPrefs, roommatePrefs) {
        let score = 0;
        const maxScore = 100;
        
        // Sleep time compatibility (25 points)
        if (userPrefs.sleep_time === roommatePrefs.sleep_time) {
            score += 25;
        } else if (userPrefs.sleep_time === 'varies' || roommatePrefs.sleep_time === 'varies') {
            score += 12;
        }
        
        // Cleanliness compatibility (25 points)
        const cleanlinessLevels = ['very_neat', 'neat', 'moderate', 'messy'];
        const userCleanIndex = cleanlinessLevels.indexOf(userPrefs.cleanliness);
        const roommateCleanIndex = cleanlinessLevels.indexOf(roommatePrefs.cleanliness);
        const cleanDiff = Math.abs(userCleanIndex - roommateCleanIndex);
        
        if (cleanDiff === 0) {
            score += 25;
        } else if (cleanDiff === 1) {
            score += 15;
        } else if (cleanDiff === 2) {
            score += 5;
        }
        
        // Study habits compatibility (25 points)
        if (userPrefs.study_habits === roommatePrefs.study_habits) {
            score += 25;
        } else if (userPrefs.study_habits === 'varies' || roommatePrefs.study_habits === 'varies') {
            score += 12;
        }
        
        // Guests comfort compatibility (10 points)
        const guestLevels = ['rarely', 'sometimes', 'often'];
        const userGuestIndex = guestLevels.indexOf(userPrefs.guests_comfort);
        const roommateGuestIndex = guestLevels.indexOf(roommatePrefs.guests_comfort);
        const guestDiff = Math.abs(userGuestIndex - roommateGuestIndex);
        
        if (guestDiff === 0) {
            score += 10;
        } else if (guestDiff === 1) {
            score += 5;
        }
        
        // Hobbies compatibility (15 points)
        const userHobbies = userPrefs.hobbies.toLowerCase().split(',').map(h => h.trim());
        const roommateHobbies = roommatePrefs.hobbies.toLowerCase().split(',').map(h => h.trim());
        
        // Count matching hobbies
        const commonHobbies = userHobbies.filter(hobby => roommateHobbies.includes(hobby));
        const matchPercentage = commonHobbies.length / Math.max(userHobbies.length, 1);
        
        score += Math.round(matchPercentage * 15);
        
        return score;
    }
    
    // Function to display search results
    function displaySearchResults(roommates) {
        if (roommates.length === 0) {
            searchResultsDiv.innerHTML = '<div class="no-results">No matching roommates found. Try adjusting your filters.</div>';
            return;
        }
        
        let html = '<div class="roommate-cards">';
        
        roommates.forEach(roommate => {
            // Determine match level based on score
            let matchLevel = '';
            let matchClass = '';
            
            if (roommate.compatibilityScore >= 75) {
                matchLevel = 'High Match';
                matchClass = 'high-match';
            } else if (roommate.compatibilityScore >= 50) {
                matchLevel = 'Medium Match';
                matchClass = 'medium-match';
            } else {
                matchLevel = 'Low Match';
                matchClass = 'low-match';
            }
            
            // Find matching preferences
            const matchingPreferences = [];
            
            // Check for matching sleep time
            if (userPreferences.sleep_time === roommate.sleep_time) {
                matchingPreferences.push('Sleep Time');
            }
            
            // Check for matching cleanliness
            if (userPreferences.cleanliness === roommate.cleanliness) {
                matchingPreferences.push('Cleanliness');
            }
            
            // Check for matching study habits
            if (userPreferences.study_habits === roommate.study_habits) {
                matchingPreferences.push('Study Habits');
            }
            
            // Check for matching guest comfort
            if (userPreferences.guests_comfort === roommate.guests_comfort) {
                matchingPreferences.push('Guest Preference');
            }
            
            // Check for matching hobbies
            const userHobbies = userPreferences.hobbies.toLowerCase().split(',').map(h => h.trim());
            const roommateHobbies = roommate.hobbies.toLowerCase().split(',').map(h => h.trim());
            const commonHobbies = userHobbies.filter(hobby => roommateHobbies.includes(hobby));
            
            if (commonHobbies.length > 0) {
                matchingPreferences.push(`Hobbies (${commonHobbies.join(', ')})`);
            }
            
            // Format hobbies as tags
            const hobbiesTags = roommate.hobbies.split(',').map(hobby => {
                const hobbyTrim = hobby.trim();
                const isCommon = commonHobbies.includes(hobbyTrim.toLowerCase());
                return `<span class="tag ${isCommon ? 'common-hobby' : ''}">${hobbyTrim}</span>`;
            }).join('');
            
            // Format values for display
            const formatSleepTime = {
                'early': 'Early sleeper',
                'late': 'Night owl',
                'varies': 'Flexible sleep schedule'
            };
            
            const formatCleanliness = {
                'very_neat': 'Very neat',
                'neat': 'Neat',
                'moderate': 'Moderately clean',
                'messy': 'Casual about cleaning'
            };
            
            const formatStudyHabits = {
                'quiet': 'Studies in silence',
                'with_music': 'Studies with music',
                'group_study': 'Prefers group study',
                'varies': 'Flexible study habits'
            };
            
            // Create matching preferences section
            let matchingPrefsHtml = '';
            if (matchingPreferences.length > 0) {
                matchingPrefsHtml = `
                    <div class="info-row matching-preferences">
                        <div class="info-label">Matching Preferences:</div>
                        <div>${matchingPreferences.join(', ')}</div>
                    </div>`;
            }
            
            html += `
                <div class="roommate-card" data-id="${roommate.student_id}">
                    <div class="card-header">
                        <h3>${roommate.first_name} ${roommate.last_name}</h3>
                        <button class="card-close-btn" title="Close">&times;</button>
                    </div>
                    <div class="card-body">
                        <div class="info-row">
                            <div class="info-label">Course/Year:</div>
                            <div>${roommate.course} / ${roommate.year}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Phone:</div>
                            <div>${roommate.phone}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Sleep Pattern:</div>
                            <div>${formatSleepTime[roommate.sleep_time]}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Cleanliness:</div>
                            <div>${formatCleanliness[roommate.cleanliness]}</div>
                        </div>
                        <div class="info-row">
                            <div class="info-label">Study Style:</div>
                            <div>${formatStudyHabits[roommate.study_habits]}</div>
                        </div>
                        ${matchingPrefsHtml}
                        ${roommate.bio ? 
                            `<div class="info-row">
                                <div class="info-label">Bio:</div>
                                <div>${roommate.bio}</div>
                            </div>` : ''}
                        <div class="tag-container">
                            ${hobbiesTags}
                        </div>
                    </div>
                    <div class="card-actions">
                        <span class="match-indicator ${matchClass}">${matchLevel} (${roommate.compatibilityScore}%)</span>
                        <button class="message-btn" data-id="${roommate.student_id}" data-name="${roommate.first_name} ${roommate.last_name}">Message</button>
                    </div>
                </div>
            `;
        });
        
        html += '</div>';
        searchResultsDiv.innerHTML = html;
        
        // Add event listeners to message buttons
        document.querySelectorAll('.message-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const roommateId = this.getAttribute('data-id');
                const roommateName = this.getAttribute('data-name');
                const card = this.closest('.roommate-card');
                const phone = card.querySelector('.info-row:nth-child(2) .info-label + div').textContent;
                
                // Change the message button to show the phone number
                this.innerHTML = `<a href="tel:${phone}">${phone}</a>`;
                this.disabled = true;
                this.style.backgroundColor = '#4CAF50';
                this.style.cursor = 'default';
            });
        });
        
        // Add event listeners to close buttons
        document.querySelectorAll('.card-close-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const card = this.closest('.roommate-card');
                if (card) {
                    card.style.display = 'none';
                }
            });
        });
    }
    
    // Function to show message
    function showMessage(message, type) {
        messageDiv.textContent = message;
        messageDiv.className = type;
        
        // Clear message after 5 seconds
        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = '';
        }, 5000);
    }
}); 