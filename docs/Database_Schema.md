# Database Schema Documentation

## Tables Overview

### Users Table
Stores user information for both admin staff and students.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| user_id | INTEGER | PRIMARY KEY | Unique user identifier |
| name | TEXT | NOT NULL | User's full name |
| email | TEXT | UNIQUE, NOT NULL | User's email address |
| password | TEXT | NOT NULL | Hashed password |
| role | TEXT | CHECK(admin/student) | User role |
| college_id | INTEGER | FOREIGN KEY | Associated college |
| student_id | TEXT | - | Student ID number |
| phone | TEXT | - | Contact number |

### Events Table
Stores all event information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| event_id | INTEGER | PRIMARY KEY | Unique event identifier |
| title | TEXT | NOT NULL | Event title |
| description | TEXT | - | Event description |
| event_type | TEXT | CHECK constraint | hackathon/workshop/tech_talk/fest/seminar |
| event_date | DATE | NOT NULL | Event date |
| event_time | TIME | NOT NULL | Event start time |
| venue | TEXT | NOT NULL | Event location |
| capacity | INTEGER | DEFAULT 100 | Maximum attendees |

### Registrations Table
Tracks student event registrations.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| registration_id | INTEGER | PRIMARY KEY | Unique registration ID |
| event_id | INTEGER | FOREIGN KEY | Associated event |
| student_id | INTEGER | FOREIGN KEY | Registered student |
| status | TEXT | registered/cancelled/waitlisted | Registration status |

### Attendance Table
Records actual event attendance.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| attendance_id | INTEGER | PRIMARY KEY | Unique attendance ID |
| event_id | INTEGER | FOREIGN KEY | Associated event |
| student_id | INTEGER | FOREIGN KEY | Attending student |
| check_in_time | DATETIME | DEFAULT CURRENT_TIMESTAMP | Check-in time |
| status | TEXT | present/absent/late | Attendance status |

### Feedback Table
Stores student feedback and ratings.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| feedback_id | INTEGER | PRIMARY KEY | Unique feedback ID |
| event_id | INTEGER | FOREIGN KEY | Associated event |
| student_id | INTEGER | FOREIGN KEY | Feedback provider |
| rating | INTEGER | CHECK(1-5) | Event rating |
| comments | TEXT | - | Optional comments |
