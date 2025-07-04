document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('adminLoginForm');
    const messageDiv = document.getElementById('message');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Reset message
        messageDiv.innerHTML = '';
        messageDiv.className = '';
        
        // Get form data
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Basic validation
        if (!username || !password) {
            showMessage('Please enter both username and password', 'error');
            return;
        }
        
        // Prepare data for submission
        const data = `username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`;
        
        // Create and send request
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/admin-login', true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        
        xhr.onload = function() {
            if (xhr.status === 200) {
                showMessage('Login successful! Redirecting...', 'success');
                
                // Redirect to admin dashboard after a short delay
                setTimeout(function() {
                    window.location.href = '/admin-dashboard.html';
                }, 1000);
            } else {
                showMessage('Login failed: ' + xhr.responseText, 'error');
            }
        };
        
        xhr.onerror = function() {
            showMessage('Request error occurred', 'error');
        };
        
        xhr.send(data);
    });
    
    function showMessage(message, type) {
        messageDiv.textContent = message;
        messageDiv.className = type;
    }
}); 