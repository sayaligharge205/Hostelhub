document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const userNameElement = document.getElementById('userName');
    const noticesContainer = document.getElementById('noticesContainer');
    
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
            
            // Load notices after getting user data
            loadNotices();
        })
        .catch(error => {
            console.error('Error:', error);
            window.location.href = '/login.html'; // Redirect to login if not authenticated
        });
    
    // Function to load notices
    function loadNotices() {
        noticesContainer.innerHTML = '<div class="loading-notices">Loading notices...</div>';
        
        fetch('/api/notices')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch notices');
                }
                return response.json();
            })
            .then(notices => {
                displayNotices(notices);
            })
            .catch(error => {
                console.error('Error:', error);
                noticesContainer.innerHTML = '<div class="error">Failed to load notices. Please refresh the page to try again.</div>';
            });
    }
    
    // Function to display notices
    function displayNotices(notices) {
        if (notices.length === 0) {
            noticesContainer.innerHTML = '<div class="no-notices">No notices available at this time.</div>';
            return;
        }
        
        let html = '';
        
        notices.forEach(notice => {
            const date = new Date(notice.created_at).toLocaleString();
            
            html += `
                <div class="notice-item">
                    <div class="notice-header">
                        <h3 class="notice-title">${notice.title}</h3>
                        <span class="notice-date">Posted: ${date}</span>
                    </div>
                    <div class="notice-content">
                        <div>${notice.content}</div>
                        ${notice.image_path ? `<img src="${notice.image_path}" alt="Notice Image" class="notice-image">` : ''}
                    </div>
                </div>
            `;
        });
        
        noticesContainer.innerHTML = html;
    }
}); 