document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const messageDiv = document.getElementById('message');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Reset message
        messageDiv.innerHTML = '';
        messageDiv.className = '';
        
        // Validate form
        if (!validateForm()) {
            return;
        }
        
        // Get form data
        const formData = new FormData(form);
        let data = '';
        
        for (const [key, value] of formData.entries()) {
            if (key !== 'confirm_password') { // Skip confirm password
                data += `${key}=${encodeURIComponent(value)}&`;
            }
        }
        
        // Remove trailing &
        data = data.slice(0, -1);
        
        // Create and send request
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/register', true);
        xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
        
        xhr.onload = function() {
            if (xhr.status >= 200 && xhr.status < 300) {
                showMessage('Registration successful! Redirecting to login...', 'success');
                
                // Redirect to login after successful registration
                setTimeout(function() {
                    window.location.href = '/login';
                }, 2000);
            } else {
                showMessage('Error registering student: ' + xhr.responseText, 'error');
            }
        };
        
        xhr.onerror = function() {
            showMessage('Request error occurred', 'error');
        };
        
        xhr.send(data);
    });
    
    function validateForm() {
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm_password').value;
        
        // Check if passwords match
        if (password !== confirmPassword) {
            showMessage('Passwords do not match!', 'error');
            return false;
        }
        
        // Check password strength (at least 8 characters)
        if (password.length < 8) {
            showMessage('Password must be at least 8 characters long!', 'error');
            return false;
        }
        
        return true;
    }
    
    function showMessage(message, type) {
        messageDiv.textContent = message;
        messageDiv.className = type;
        
        // Scroll to message
        messageDiv.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}); 