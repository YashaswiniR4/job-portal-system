USE job_portal;

UPDATE users SET password = '$2a$10$2FXLVJfaYq41K/9OjIDQZeJ3YTEcH6dKYYLhQjA2YwoqaqG0S7wHe' WHERE email = 'admin@jobportal.com';
UPDATE users SET password = '$2a$10$bG6Z6vyqWqkING9fBYbUFuFT8GYnySRtwXN0hxRrgpzEJzeUcfyK6' WHERE email = 'employer@techsolutions.com';
UPDATE users SET password = '$2a$10$ywYnaGhfsp8Ud3nhFV5Qa.ePvZvyu8ez1dYbMTcRK9jObdUeB38me' WHERE email = 'candidate@email.com';

SELECT 'Passwords updated successfully' as status;