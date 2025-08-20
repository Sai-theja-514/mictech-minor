document.addEventListener('DOMContentLoaded', function() {
    var branchSelect = document.getElementById('branch');
    var minorCourseSelect = document.getElementById('minor_course');
    var form = document.getElementById('registerForm');
    var regnoInput = document.getElementById('regno');

    // Get all form elements except regno and submit button
    var formFields = Array.from(form.elements).filter(function(el){
        return el.id !== 'regno' && el.type !== 'submit';
    });

    // Disable all fields except regno initially
    formFields.forEach(function(f) { f.disabled = true; });

    // For minor course filtering
    var allCourseOptions = Array.from(minorCourseSelect.options).map(function(opt) {
        return { value: opt.value, text: opt.text };
    });

    function updateCourseOptions() {
        var selectedBranch = branchSelect.value;
        minorCourseSelect.innerHTML = '';
        var defaultOption = allCourseOptions.find(opt => opt.value === '');
        if (defaultOption) {
            minorCourseSelect.appendChild(new Option(defaultOption.text, defaultOption.value));
        }
        allCourseOptions.forEach(function(opt) {
            if (opt.value !== '' && opt.value !== selectedBranch) {
                minorCourseSelect.appendChild(new Option(opt.text, opt.value));
            }
        });
        minorCourseSelect.selectedIndex = 0;
    }

    branchSelect.addEventListener('change', updateCourseOptions);
    updateCourseOptions();

    // Regno check logic
    regnoInput.addEventListener('blur', function() {
        var regno = regnoInput.value.trim();
        if (regno.length === 0) {
            formFields.forEach(function(f) { f.disabled = true; });
            return;
        }
        // AJAX call to checkregno.php
        fetch('checkregno.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: 'regno=' + encodeURIComponent(regno)
        })
        .then(res => res.json())
        .then(data => {
            if (data.exists) {
                formFields.forEach(function(f) { f.disabled = false; });
            } else {
                formFields.forEach(function(f) { f.disabled = true; });
                alert(data.message || "Registration number not recognized. Please contact admin.");
            }
        })
        .catch(function() {
            formFields.forEach(function(f) { f.disabled = true; });
            alert("Error checking registration number. Please try again later.");
        });
    });

    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();

        // Email domain validation before submitting form
        const email = form.elements['email'].value.trim();
        const allowedDomains = ['mictech.ac.in', 'mictech.edu.in'];
        const emailDomain = email.substring(email.lastIndexOf('@') + 1).toLowerCase();

        if (!allowedDomains.includes(emailDomain)) {
            alert("Email must be from mictech.ac.in or mictech.edu.in domain.");
            return; // Prevent submission
        }

        var formData = new FormData(form);

        fetch('register.php', {
            method: 'POST',
            body: formData
        })
        .then(response => response.text())
        .then(text => {
            try {
                const data = JSON.parse(text);
                if (data.success) {
                    alert(data.message || 'Registration Successful!');

                    // Generate PDF acknowledgment here using jsPDF
                    const { jsPDF } = window.jspdf;
                    const pdf = new jsPDF();

                    // Create a new Image instance
                    const img = new Image();
                    img.src = 'head.jpg'; // relative path to your image

                    img.onload = function () {
                        pdf.addImage(img, 'JPEG', 5, 5, 200, 30);

                        pdf.setFontSize(18);
                        pdf.text('Minor Course Acknowledgement Letter', 105, 50, null, null, 'center');

                        pdf.setFontSize(12);
                        pdf.text(`Registration Number: ${form.elements['regno'].value}`, 20, 70);
                        pdf.text(`Name: ${form.elements['name'].value}`, 20, 80);
                        pdf.text(`Email: ${form.elements['email'].value}`, 20, 90);
                        pdf.text(`Phone: ${form.elements['phone'].value}`, 20, 100);
                        pdf.text(`Branch: ${form.elements['branch'].value}`, 20, 110);
                        pdf.text(`Minor Course: ${form.elements['minor_course'].value}`, 20, 120);

                        

                        const filename = `Acknowledgement_${form.elements['regno'].value}.pdf`;
                        pdf.save(filename);

                        form.reset();
                        updateCourseOptions();

                        window.location.href = 'registrationform.html';
                    };

                    img.onerror = function () {
                        alert('Could not load header image!');
                    };
                } else {
                    alert(data.message || 'Registration failed. Please try again.');
                }
            } catch (e) {
                console.error("Invalid JSON:", text);
                alert("Server error: " + text);
            }
        })
        .catch(function(error) {
            alert('Error submitting form. Please try again later.');
            console.error('Submit error:', error);
        });
    });
});
