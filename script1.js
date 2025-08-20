function validateLogin(event) {
    event.preventDefault();
    var user = document.getElementById('userid').value.trim();
    var pass = document.getElementById('password').value;
    if (user === "Controller" && pass === "MIC@2025") {
      // Redirect to your desired page, e.g., admin-dashboard.html
      window.location.href = "dashboard.html";
      return true;
    } else {
      document.getElementById('error-msg').style.display = 'block';
      setTimeout(function() {
        document.getElementById('error-msg').style.display = 'none';
      }, 1800);
      return false;
    }
  }
  