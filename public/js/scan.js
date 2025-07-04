document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const userNameElement = document.getElementById('userName');
    const statusBadgeElement = document.getElementById('statusBadge');
    const optionsSection = document.getElementById('optionsSection');
    const entryFormSection = document.getElementById('entryFormSection');
    const exitFormSection = document.getElementById('exitFormSection');
    const entryBtn = document.getElementById('entryBtn');
    const exitBtn = document.getElementById('exitBtn');
    const entryForm = document.getElementById('entryForm');
    const exitForm = document.getElementById('exitForm');
    const cancelEntryBtn = document.getElementById('cancelEntryBtn');
    const cancelExitBtn = document.getElementById('cancelExitBtn');
    const successModal = document.getElementById('successModal');
    const successTitle = document.getElementById('successTitle');
    const successMessage = document.getElementById('successMessage');
    const successTime = document.getElementById('successTime');
    const successDoneBtn = document.getElementById('successDoneBtn');
    const exitPurpose = document.getElementById('exitPurpose');
    const otherReasonContainer = document.getElementById('otherReasonContainer');
    const exitReason = document.getElementById('exitReason');
    const statusMessage = document.getElementById('statusMessage');
    
    // Current user status
    let studentStatus = '';
    
    // Initialize date field with current time plus 1 hour
    if (document.getElementById('expectedReturn')) {
        const now = new Date();
        now.setHours(now.getHours() + 1);
        document.getElementById('expectedReturn').value = formatDateTimeForInput(now);
    }
    
    // Fetch user data
    fetchUserData();
    
    // Event listeners
    entryBtn.addEventListener('click', function() {
        showEntryForm();
    });
    
    exitBtn.addEventListener('click', function() {
        showExitForm();
    });
    
    cancelEntryBtn.addEventListener('click', function() {
        showOptions();
    });
    
    cancelExitBtn.addEventListener('click', function() {
        showOptions();
    });
    
    // Handle purpose selection change
    if (exitPurpose) {
        exitPurpose.addEventListener('change', function() {
            if (this.value === 'other') {
                otherReasonContainer.style.display = 'block';
                exitReason.setAttribute('required', 'required');
            } else {
                otherReasonContainer.style.display = 'none';
                exitReason.removeAttribute('required');
            }
        });
    }
    
    entryForm.addEventListener('submit', function(e) {
        e.preventDefault();
        handleFormSubmission('entry', new FormData(entryForm));
    });
    
    exitForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(exitForm);
        // If purpose is not "other", add the purpose as reason
        if (exitPurpose.value !== 'other') {
            formData.set('reason', exitPurpose.options[exitPurpose.selectedIndex].text);
        }
        // Make sure to include the purpose field in the form data
        formData.set('purpose', exitPurpose.value);
        handleFormSubmission('exit', formData);
    });
    
    successDoneBtn.addEventListener('click', function() {
        hideSuccessModal();
        showOptions();
    });
    
    // Functions
    function fetchUserData() {
        // Fetch user data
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
                
                // Fetch student status
                return fetch('/api/student-status');
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch status');
                }
                return response.json();
            })
            .then(data => {
                // Set student status
                studentStatus = data.status;
                updateStatusBadge();
                updateButtonVisibility();
            })
            .catch(error => {
                console.error('Error:', error);
                window.location.href = '/login.html'; // Redirect to login if not authenticated
            });
    }
    
    function updateStatusBadge() {
        statusBadgeElement.textContent = studentStatus === 'inHostel' ? 'In Hostel' : 'Out of Hostel';
        statusBadgeElement.className = 'status-badge status-' + studentStatus;
    }
    
    function updateButtonVisibility() {
        if (studentStatus === 'inHostel') {
            entryBtn.style.display = 'none';
            exitBtn.style.display = 'block';
            statusMessage.textContent = 'You are currently in the hostel. Click "Exit" if you are leaving.';
            statusMessage.className = 'status-message in-hostel';
        } else {
            entryBtn.style.display = 'block';
            exitBtn.style.display = 'none';
            statusMessage.textContent = 'You are currently outside the hostel. Click "Entry" when you return.';
            statusMessage.className = 'status-message out-hostel';
        }
    }
    
    function showOptions() {
        entryFormSection.classList.add('hidden');
        exitFormSection.classList.add('hidden');
        optionsSection.classList.remove('hidden');
        updateButtonVisibility();
    }
    
    function showEntryForm() {
        optionsSection.classList.add('hidden');
        exitFormSection.classList.add('hidden');
        entryFormSection.classList.remove('hidden');
    }
    
    function showExitForm() {
        optionsSection.classList.add('hidden');
        entryFormSection.classList.add('hidden');
        exitFormSection.classList.remove('hidden');
    }
    
    function handleFormSubmission(type, formData) {
        // Create URL encoded data
        let data = '';
        for (const [key, value] of formData.entries()) {
            data += `${key}=${encodeURIComponent(value)}&`;
        }
        data = data.slice(0, -1);
        
        // Submit form data
        fetch('/api/entry-exit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: data
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to submit form');
            }
            return response.json();
        })
        .then(result => {
            if (result.success) {
                // Update student status
                studentStatus = result.status;
                updateStatusBadge();
                
                // Show success modal
                showSuccessModal(type, result.message);
                
                // Reset forms
                entryForm.reset();
                exitForm.reset();
                
                // Initialize date field again
                if (document.getElementById('expectedReturn')) {
                    const now = new Date();
                    now.setHours(now.getHours() + 1);
                    document.getElementById('expectedReturn').value = formatDateTimeForInput(now);
                }
            }
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Error submitting form. Please try again.');
        });
    }
    
    function showSuccessModal(type, message) {
        successTitle.textContent = type === 'entry' ? 'Entry Successful' : 'Exit Successful';
        successMessage.textContent = message;
        
        // Set current time
        const now = new Date();
        successTime.textContent = `Time: ${now.toLocaleTimeString()}`;
        
        successModal.classList.remove('hidden');
    }
    
    function hideSuccessModal() {
        successModal.classList.add('hidden');
    }
    
    function formatDateTimeForInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }
}); 