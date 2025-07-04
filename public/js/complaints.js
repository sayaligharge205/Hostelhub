document.addEventListener('DOMContentLoaded', function() {
    const userNameElement = document.getElementById('userName');
    const complaintForm = document.getElementById('complaintForm');
    const messageDiv = document.getElementById('message');
    const complaintsListDiv = document.getElementById('complaintsList');
    
    let userId = null;
    
    // Fetch user data and check authentication
    fetch('/api/user')
        .then(response => {
            if (!response.ok) {
                throw new Error('Not logged in');
            }
            return response.json();
        })
        .then(userData => {
            console.log('User data:', userData);
            userId = userData.userId;
            if (!userId) {
                console.error('userId not found in user data:', userData);
                showMessage('Error: User ID not found. Please try logging out and back in.', 'error');
                return;
            }
            console.log('Using userId:', userId);
            userNameElement.textContent = `${userData.firstName} ${userData.lastName}`;
            
            // After getting user data, load complaints
            loadComplaints();
        })
        .catch(error => {
            console.error('Error:', error);
            window.location.href = '/login.html'; // Redirect to login if not authenticated
        });
    
    // Handle complaint form submission
    complaintForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!userId) {
            console.error('No userId available for complaint submission');
            showMessage('Error: User ID not available. Please try logging out and back in.', 'error');
            return;
        }
        
        const subject = document.getElementById('subject').value.trim();
        const description = document.getElementById('description').value.trim();
        
        if (!subject || !description) {
            showMessage('Please fill in all fields', 'error');
            return;
        }
        
        console.log('Submitting complaint:');
        console.log('UserId:', userId);
        console.log('Subject:', subject);
        console.log('Description:', description);
        
        // Prepare data for submission
        const data = `subject=${encodeURIComponent(subject)}&description=${encodeURIComponent(description)}`;
        
        // First try the regular POST endpoint
        submitComplaint(subject, description, false)
            .catch(error => {
                console.error('Regular submission failed, trying alternative endpoint:', error);
                return submitComplaint(subject, description, true);
            })
            .then(result => {
                console.log('Success response:', result);
                showMessage('Complaint submitted successfully!', 'success');
                complaintForm.reset();
                
                // Reload complaints after submission
                loadComplaints();
            })
            .catch(error => {
                console.error('All submission attempts failed:', error);
                showMessage('Failed to submit complaint. Please try again.', 'error');
            });
    });
    
    // Function to submit complaints with option to use alternative endpoint
    function submitComplaint(subject, description, useAlt) {
        if (useAlt) {
            // Use GET request with URL parameters
            const url = `/api/complaints/submit-alt?subject=${encodeURIComponent(subject)}&description=${encodeURIComponent(description)}`;
            return fetch(url)
                .then(response => {
                    console.log('Alt response status:', response.status);
                    if (!response.ok) {
                        return response.text().then(text => {
                            console.error('Alt error response text:', text);
                            throw new Error(`Failed to submit complaint (alt): ${response.status} ${response.statusText} - ${text}`);
                        });
                    }
                    return response.text();
                });
        } else {
            // Use regular POST request
            const data = `subject=${encodeURIComponent(subject)}&description=${encodeURIComponent(description)}`;
            return fetch('/api/complaints/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: data
            })
            .then(response => {
                console.log('Response status:', response.status);
                if (!response.ok) {
                    return response.text().then(text => {
                        console.error('Error response text:', text);
                        throw new Error(`Failed to submit complaint: ${response.status} ${response.statusText} - ${text}`);
                    });
                }
                return response.text();
            });
        }
    }
    
    // Function to load user's complaints
    function loadComplaints() {
        if (!userId) {
            console.error('No userId available for loading complaints');
            complaintsListDiv.innerHTML = '<div class="error">User ID not available. Please try logging out and back in.</div>';
            return;
        }
        
        complaintsListDiv.innerHTML = '<div class="loading">Loading your complaints...</div>';
        
        fetch('/api/complaints')
            .then(response => {
                if (!response.ok) {
                    return response.text().then(text => {
                        console.error('Error response text:', text);
                        throw new Error(`Failed to fetch complaints: ${response.status} ${response.statusText} - ${text}`);
                    });
                }
                return response.json();
            })
            .then(complaints => {
                console.log('Complaints loaded:', complaints);
                displayComplaints(complaints);
            })
            .catch(error => {
                console.error('Error:', error);
                complaintsListDiv.innerHTML = '<div class="error">Failed to load complaints. Please refresh the page to try again.</div>';
            });
    }
    
    // Function to display complaints
    function displayComplaints(complaints) {
        if (complaints.length === 0) {
            complaintsListDiv.innerHTML = '<div class="no-complaints">You have not submitted any complaints yet.</div>';
            return;
        }
        
        let html = '';
        
        complaints.forEach(complaint => {
            const date = new Date(complaint.created_at).toLocaleString();
            const updatedDate = new Date(complaint.updated_at).toLocaleString();
            
            html += `
                <div class="complaint-item">
                    <div class="complaint-header">
                        <div class="complaint-subject">${complaint.subject}</div>
                        <span class="complaint-status status-${complaint.status}">${complaint.status}</span>
                    </div>
                    <div class="complaint-date">Submitted: ${date}</div>
                    <div class="complaint-description">${complaint.description}</div>
                    ${complaint.admin_response ? 
                        `<div class="complaint-response">
                            <div class="complaint-response-header">Admin Response:</div>
                            <div>${complaint.admin_response}</div>
                            <div class="complaint-date">Last Updated: ${updatedDate}</div>
                         </div>` : ''}
                </div>
            `;
        });
        
        complaintsListDiv.innerHTML = html;
    }
    
    // Function to show message
    function showMessage(message, type) {
        messageDiv.textContent = message;
        messageDiv.className = type;
        console.log(`Message displayed: ${message} (${type})`);
        
        // Clear message after 5 seconds
        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = '';
        }, 5000);
    }
}); 