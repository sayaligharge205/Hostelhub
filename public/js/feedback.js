document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const userNameElement = document.getElementById('userName');
    const feedbackForm = document.getElementById('feedbackForm');
    const feedbacksListDiv = document.getElementById('feedbacksList');
    const messageDiv = document.getElementById('message');
    
    // State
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
            userId = userData.userId;
            userNameElement.textContent = `${userData.firstName} ${userData.lastName}`;
            
            // Load user's previous feedback after getting user data
            loadFeedback();
        })
        .catch(error => {
            console.error('Error:', error);
            window.location.href = '/login.html'; // Redirect to login if not authenticated
        });
    
    // Handle feedback form submission
    feedbackForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const category = document.getElementById('category').value;
        const rating = document.querySelector('input[name="rating"]:checked').value;
        const comments = document.getElementById('comments').value;
        const isAnonymous = document.getElementById('isAnonymous').checked;
        
        // Validate required fields
        if (!category || !rating || !comments) {
            showMessage('Please fill in all required fields.', 'error');
            return;
        }
        
        // Prepare data for submission
        const feedbackData = {
            category,
            rating,
            message: comments,
            isAnonymous
        };
        
        // Submit feedback
        submitFeedback(feedbackData);
    });
    
    // Function to submit feedback
    function submitFeedback(feedbackData) {
        fetch('/api/feedback/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(feedbackData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to submit feedback');
            }
            return response.json();
        })
        .then(result => {
            showMessage('Feedback submitted successfully!', 'success');
            
            // Reset form
            feedbackForm.reset();
            
            // Reload feedback list
            loadFeedback();
        })
        .catch(error => {
            console.error('Error:', error);
            showMessage('Failed to submit feedback. Please try again.', 'error');
        });
    }
    
    // Function to load user's feedback
    function loadFeedback() {
        if (!userId) {
            console.error('No userId available for loading feedback');
            feedbacksListDiv.innerHTML = '<div class="error">User ID not available. Please try logging out and back in.</div>';
            return;
        }
        
        feedbacksListDiv.innerHTML = '<div class="loading">Loading your feedback...</div>';
        
        fetch('/api/feedback')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch feedback');
                }
                return response.json();
            })
            .then(feedbackList => {
                displayFeedback(feedbackList);
            })
            .catch(error => {
                console.error('Error:', error);
                feedbacksListDiv.innerHTML = '<div class="error">Failed to load feedback. Please refresh the page to try again.</div>';
            });
    }
    
    // Function to display feedback list
    function displayFeedback(feedbackList) {
        if (feedbackList.length === 0) {
            feedbacksListDiv.innerHTML = '<div class="no-feedback">You have not submitted any feedback yet.</div>';
            return;
        }
        
        let html = '';
        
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
        
        feedbackList.forEach(feedback => {
            const date = new Date(feedback.created_at).toLocaleString();
            const stars = '★'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating);
            
            html += `
                <div class="feedback-item">
                    <div class="feedback-header">
                        <span class="feedback-category">${formatCategory[feedback.category]}</span>
                        <span class="status-badge status-${feedback.status}">${feedback.status}</span>
                    </div>
                    <div class="feedback-date">Submitted: ${date}</div>
                    <div class="feedback-rating">${stars} (${feedback.rating}/5)</div>
                    <div class="feedback-comments">${feedback.comments}</div>
                    ${feedback.admin_response ? 
                        `<div class="feedback-response">
                            <div class="feedback-response-header">Admin Response:</div>
                            <div>${feedback.admin_response}</div>
                         </div>` : ''}
                    <div class="feedback-anonymous-indicator" style="margin-top: 10px; font-size: 0.8em; color: #666;">
                        ${feedback.is_anonymous ? 'Submitted anonymously' : ''}
                    </div>
                </div>
            `;
        });
        
        feedbacksListDiv.innerHTML = html;
    }
    
    // Function to show message
    function showMessage(message, type) {
        messageDiv.textContent = message;
        messageDiv.className = `message ${type}`;
        messageDiv.style.display = 'block';
        
        // Scroll to message
        messageDiv.scrollIntoView({ behavior: 'smooth' });
        
        // Clear message after 5 seconds
        setTimeout(() => {
            messageDiv.textContent = '';
            messageDiv.className = 'message';
            messageDiv.style.display = 'none';
        }, 5000);
    }
}); 