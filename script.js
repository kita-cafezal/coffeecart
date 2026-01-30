// Google Sheets Configuration
// IMPORTANT: Replace this with your actual Google Sheets Web App URL
const GOOGLE_SHEETS_URL = 'https://script.google.com/macros/s/AKfycbxeo--NpeviOB7te2sqlth3VN8um2jcooAFz4frIfsUldHQn4VGQ8KOGqwD0vvktAhL/exec';

// Mobile Menu Toggle
const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
const navMenu = document.getElementById('nav-menu');

mobileMenuToggle.addEventListener('click', () => {
    navMenu.style.display = navMenu.style.display === 'flex' ? 'none' : 'flex';
    if (navMenu.style.display === 'flex') {
        navMenu.style.flexDirection = 'column';
        navMenu.style.position = 'absolute';
        navMenu.style.top = '100%';
        navMenu.style.left = '0';
        navMenu.style.right = '0';
        navMenu.style.backgroundColor = 'white';
        navMenu.style.padding = '20px';
        navMenu.style.boxShadow = '0 5px 10px rgba(0,0,0,0.1)';
        navMenu.style.gap = '15px';
    }
});

// Calendar Functionality
let currentDate = new Date();
let selectedDate = null;
let selectedTimeSlot = null;

// Pre-booked slots for demonstration
const bookedSlots = {
    '2023-06-15': ['09:00 AM', '02:00 PM'],
    '2023-06-18': ['10:00 AM', '03:00 PM'],
    '2023-06-22': ['11:00 AM', '04:00 PM']
};

function renderCalendar() {
    const calendarDays = document.getElementById('calendar-days');
    calendarDays.innerHTML = '';
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Update current month display
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('current-month').textContent = monthNames[month] + ' ' + year;
    
    // Get first day of month and total days
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const totalDays = lastDay.getDate();
    const firstDayIndex = firstDay.getDay();
    
    // Previous month days
    const prevLastDay = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex; i > 0; i--) {
        const day = document.createElement('div');
        day.className = 'day disabled';
        day.textContent = prevLastDay - i + 1;
        calendarDays.appendChild(day);
    }
    
    // Current month days
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 1; i <= totalDays; i++) {
        const day = document.createElement('div');
        day.className = 'day';
        day.textContent = i;
        
        const date = new Date(year, month, i);
        
        // Disable past dates
        if (date < today) {
            day.classList.add('disabled');
        }
        
        // Mark selected date
        if (selectedDate && 
            selectedDate.getDate() === i && 
            selectedDate.getMonth() === month && 
            selectedDate.getFullYear() === year) {
            day.classList.add('selected');
        }
        
        // Mark dates with booked slots
        const dateString = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(i).padStart(2, '0');
        if (bookedSlots[dateString]) {
            day.innerHTML = i + '<br><small>' + bookedSlots[dateString].length + ' booked</small>';
        }
        
        day.addEventListener('click', () => {
            if (!day.classList.contains('disabled')) {
                // Remove selected class from all days
                document.querySelectorAll('.day').forEach(d => {
                    d.classList.remove('selected');
                });
                
                // Add selected class to clicked day
                day.classList.add('selected');
                
                // Update selected date
                selectedDate = new Date(year, month, i);
                document.getElementById('date').value = monthNames[month] + ' ' + i + ', ' + year;
                
                // Clear date error
                clearError('date');
                
                // Reset selected time slot
                selectedTimeSlot = null;
                document.getElementById('time').value = '';
                clearError('time');
                
                // Render time slots for selected date
                renderTimeSlots();
            }
        });
        
        calendarDays.appendChild(day);
    }
    
    // Next month days (to fill the grid)
    const totalCells = 42; // 6 rows * 7 columns
    const nextDays = totalCells - (firstDayIndex + totalDays);
    for (let i = 1; i <= nextDays; i++) {
        const day = document.createElement('div');
        day.className = 'day disabled';
        day.textContent = i;
        calendarDays.appendChild(day);
    }
}

function renderTimeSlots() {
    const timeSlotsContainer = document.getElementById('time-slots-container');
    timeSlotsContainer.innerHTML = '';
    
    if (!selectedDate) return;
    
    // Generate time slots (every 2 hours from 7am to 7pm)
    const timeSlots = [];
    for (let hour = 7; hour <= 19; hour += 2) {
        const period = hour < 12 ? 'AM' : 'PM';
        const displayHour = hour % 12 === 0 ? 12 : hour % 12;
        const timeString = displayHour + ':00 ' + period;
        timeSlots.push(timeString);
    }
    
    // Check for booked slots on selected date
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth() + 1;
    const day = selectedDate.getDate();
    const dateString = year + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    const bookedForDate = bookedSlots[dateString] || [];
    
    // Create time slot elements
    timeSlots.forEach(slot => {
        const slotElement = document.createElement('div');
        slotElement.className = 'time-slot';
        slotElement.textContent = slot;
        
        // Check if slot is booked
        if (bookedForDate.includes(slot)) {
            slotElement.classList.add('booked');
        }
        
        // Mark as selected if previously selected
        if (selectedTimeSlot === slot) {
            slotElement.classList.add('selected');
        }
        
        slotElement.addEventListener('click', () => {
            if (!slotElement.classList.contains('booked')) {
                // Remove selected class from all time slots
                document.querySelectorAll('.time-slot').forEach(t => {
                    t.classList.remove('selected');
                });
                
                // Add selected class to clicked slot
                slotElement.classList.add('selected');
                
                // Update selected time slot
                selectedTimeSlot = slot;
                document.getElementById('time').value = slot;
                
                // Clear time error
                clearError('time');
            }
        });
        
        timeSlotsContainer.appendChild(slotElement);
    });
}

// Calendar navigation
document.getElementById('prev-month').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
});

document.getElementById('next-month').addEventListener('click', () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
});

// Form validation
function validateForm() {
    let isValid = true;
    
    // Validate name
    const name = document.getElementById('name').value.trim();
    if (!name) {
        showError('name', 'Please enter your name');
        isValid = false;
    } else {
        clearError('name');
    }
    
    // Validate email
    const email = document.getElementById('email').value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        showError('email', 'Please enter your email address');
        isValid = false;
    } else if (!emailRegex.test(email)) {
        showError('email', 'Please enter a valid email address');
        isValid = false;
    } else {
        clearError('email');
    }
    
    // Validate phone
    const phone = document.getElementById('phone').value.trim();
    if (!phone) {
        showError('phone', 'Please enter your phone number');
        isValid = false;
    } else if (phone.length < 10) {
        showError('phone', 'Please enter a valid phone number');
        isValid = false;
    } else {
        clearError('phone');
    }
    
    // Validate event type
    const eventType = document.getElementById('event-type').value;
    if (!eventType) {
        showError('event-type', 'Please select an event type');
        isValid = false;
    } else {
        clearError('event-type');
    }
    
    // Validate date
    if (!selectedDate) {
        showError('date', 'Please select a date');
        isValid = false;
    } else {
        clearError('date');
    }
    
    // Validate time
    if (!selectedTimeSlot) {
        showError('time', 'Please select a time slot');
        isValid = false;
    } else {
        clearError('time');
    }
    
    return isValid;
}

function showError(fieldId, message) {
    const formGroup = document.getElementById(fieldId).closest('.form-group');
    const errorElement = document.getElementById(fieldId + '-error');
    
    formGroup.classList.add('error');
    errorElement.textContent = message;
    errorElement.style.display = 'block';
}

function clearError(fieldId) {
    const formGroup = document.getElementById(fieldId).closest('.form-group');
    const errorElement = document.getElementById(fieldId + '-error');
    
    formGroup.classList.remove('error');
    errorElement.style.display = 'none';
}

// Form submission
const bookingForm = document.getElementById('booking-form');
const submitBtn = document.getElementById('submit-btn');
const btnText = document.getElementById('btn-text');
const btnSpinner = document.getElementById('btn-spinner');
const confirmationModal = document.getElementById('confirmation-modal');
const errorModal = document.getElementById('error-modal');
const bookingDetails = document.getElementById('booking-details');
const modalMessage = document.getElementById('modal-message');
const errorMessage = document.getElementById('error-message');
const closeModal = document.getElementById('close-modal');
const closeErrorModal = document.getElementById('close-error-modal');

// Test if the Google Apps Script is accessible
async function testGoogleSheetsConnection() {
    try {
        const response = await fetch(GOOGLE_SHEETS_URL, {
            method: 'HEAD',
            mode: 'no-cors'
        });
        return true;
    } catch (error) {
        console.log('Using fallback storage (LocalStorage)');
        return false;
    }
}

// Save booking to Google Sheets
async function saveToGoogleSheets(bookingData) {
    try {
        const formData = new FormData();
        Object.keys(bookingData).forEach(key => {
            formData.append(key, bookingData[key]);
        });
        
        const response = await fetch(GOOGLE_SHEETS_URL, {
            method: 'POST',
            body: formData
        });
        
        if (!response.ok) {
            throw new Error('Failed to save to Google Sheets');
        }
        
        return await response.text();
    } catch (error) {
        console.error('Error saving to Google Sheets:', error);
        // Fallback to localStorage
        return saveToLocalStorage(bookingData);
    }
}

// Fallback: Save to localStorage
function saveToLocalStorage(bookingData) {
    try {
        // Get existing bookings or initialize empty array
        const existingBookings = JSON.parse(localStorage.getItem('coffeeCartBookings') || '[]');
        
        // Add new booking with ID and timestamp
        const bookingWithId = {
            id: Date.now(),
            timestamp: new Date().toISOString(),
            ...bookingData
        };
        
        existingBookings.push(bookingWithId);
        localStorage.setItem('coffeeCartBookings', JSON.stringify(existingBookings));
        
        // Also mark the time slot as booked
        const dateStr = selectedDate.toISOString().split('T')[0];
        if (!bookedSlots[dateStr]) {
            bookedSlots[dateStr] = [];
        }
        bookedSlots[dateStr].push(selectedTimeSlot);
        
        return 'success';
    } catch (error) {
        console.error('Error saving to localStorage:', error);
        throw error;
    }
}

// Download bookings as CSV (for admin use)
function downloadBookingsCSV() {
    const bookings = JSON.parse(localStorage.getItem('coffeeCartBookings') || '[]');
    if (bookings.length === 0) {
        alert('No bookings found');
        return;
    }
    
    // Convert to CSV
    const headers = ['ID', 'Timestamp', 'Name', 'Email', 'Phone', 'Event Type', 'Date', 'Time', 'Guests', 'Location', 'Notes'];
    const csvRows = [
        headers.join(','),
        ...bookings.map(booking => [
            booking.id,
            booking.timestamp,
            '"' + booking.name.replace(/"/g, '""') + '"',
            booking.email,
            booking.phone,
            booking.eventType,
            booking.date,
            booking.time,
            booking.guests || '',
            '"' + (booking.location || '').replace(/"/g, '""') + '"',
            '"' + (booking.notes || '').replace(/"/g, '""') + '"'
        ].join(','))
    ];
    
    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'coffee-cart-bookings-' + new Date().toISOString().split('T')[0] + '.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Add admin download button (hidden by default, can be accessed via console)
function addAdminDownloadButton() {
    const adminBtn = document.createElement('button');
    adminBtn.id = 'admin-download-btn';
    adminBtn.innerHTML = '<i class="fas fa-download"></i> Download Bookings';
    adminBtn.className = 'btn';
    adminBtn.style.position = 'fixed';
    adminBtn.style.bottom = '20px';
    adminBtn.style.right = '20px';
    adminBtn.style.zIndex = '1000';
    adminBtn.style.display = 'none'; // Hidden by default
    adminBtn.onclick = downloadBookingsCSV;
    document.body.appendChild(adminBtn);
    
    // Show button when pressing Ctrl+Shift+D
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'D') {
            adminBtn.style.display = adminBtn.style.display === 'none' ? 'block' : 'none';
        }
    });
}

bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!validateForm()) {
        return;
    }
    
    // Show loading state
    submitBtn.disabled = true;
    btnText.textContent = 'Processing...';
    btnSpinner.style.display = 'inline-block';
    
    try {
        // Collect form data
        const formData = {
            name: document.getElementById('name').value.trim(),
            email: document.getElementById('email').value.trim(),
            phone: document.getElementById('phone').value.trim(),
            eventType: document.getElementById('event-type').value,
            date: document.getElementById('date').value,
            time: selectedTimeSlot,
            guests: document.getElementById('guests').value || 'Not specified',
            location: document.getElementById('location').value.trim() || 'Not specified',
            notes: document.getElementById('notes').value.trim() || 'None'
        };
        
        // Save to Google Sheets (with localStorage fallback)
        const result = await saveToGoogleSheets(formData);
        
        // Display booking details in modal
        bookingDetails.innerHTML = '<strong>Name:</strong> ' + formData.name + '<br>' +
                                   '<strong>Email:</strong> ' + formData.email + '<br>' +
                                   '<strong>Date:</strong> ' + formData.date + '<br>' +
                                   '<strong>Time:</strong> ' + formData.time + '<br>' +
                                   '<strong>Event Type:</strong> ' + formData.eventType + '<br>' +
                                   '<strong>Guests:</strong> ' + formData.guests;
        
        // Show confirmation modal
        confirmationModal.style.display = 'flex';
        
        // Reset form
        bookingForm.reset();
        selectedDate = null;
        selectedTimeSlot = null;
        document.getElementById('date').value = '';
        document.getElementById('time').value = '';
        
        // Reset calendar selection
        document.querySelectorAll('.day').forEach(d => {
            d.classList.remove('selected');
        });
        
        // Reset time slots
        document.querySelectorAll('.time-slot').forEach(t => {
            t.classList.remove('selected');
        });
        
        // Update calendar to show new booking
        renderCalendar();
        
    } catch (error) {
        console.error('Booking submission error:', error);
        errorMessage.textContent = 'There was an error submitting your booking. Please try again or contact us directly.';
        errorModal.style.display = 'flex';
    } finally {
        // Reset button state
        submitBtn.disabled = false;
        btnText.textContent = 'Book Now';
        btnSpinner.style.display = 'none';
    }
});

// Close modals
closeModal.addEventListener('click', () => {
    confirmationModal.style.display = 'none';
});

closeErrorModal.addEventListener('click', () => {
    errorModal.style.display = 'none';
});

// Close modal when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === confirmationModal) {
        confirmationModal.style.display = 'none';
    }
    if (e.target === errorModal) {
        errorModal.style.display = 'none';
    }
});

// Smooth scrolling for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        e.preventDefault();
        
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const targetElement = document.querySelector(targetId);
        if (targetElement) {
            window.scrollTo({
                top: targetElement.offsetTop - 80,
                behavior: 'smooth'
            });
            
            // Close mobile menu if open
            if (window.innerWidth <= 768) {
                navMenu.style.display = 'none';
            }
        }
    });
});

// Initialize calendar
renderCalendar();
addAdminDownloadButton();

// Set today as default selected date
selectedDate = new Date();
selectedDate.setHours(0, 0, 0, 0);
const today = new Date();
today.setHours(0, 0, 0, 0);

// If today is not in the past, select it
if (selectedDate >= today) {
    const currentDay = selectedDate.getDate();
    const currentMonth = selectedDate.getMonth();
    const currentYear = selectedDate.getFullYear();
    
    // Find and click today's date in the calendar
    setTimeout(() => {
        const days = document.querySelectorAll('.day:not(.disabled)');
        days.forEach(day => {
            if (parseInt(day.textContent) === currentDay) {
                // Check if this day element corresponds to current month
                // (simplified check for demo purposes)
                day.click();
            }
        });
    }, 100);
}

// Test Google Sheets connection on load
window.addEventListener('load', () => {
    testGoogleSheetsConnection().then(isConnected => {
        if (isConnected) {
            console.log('Google Sheets connection available');
        } else {
            console.log('Using fallback storage (bookings saved to browser)');
            modalMessage.innerHTML += '<br><small>Note: Bookings are saved locally to your browser.</small>';
        }
    });
});