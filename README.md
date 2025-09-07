# Campus Event Management Platform

- Overview:
This project is a backend REST API built to handle event management for college campuses. It supports features such as user registrations, tracking attendance, collecting feedback, and generating reports — all for multiple colleges.

- Features:
* Allows users to register and login securely using JWT tokens.
* Provides admin capabilities for creating and managing events.
* Lets students register for events and track their attendance.
* Supports feedback submissions with event ratings.
* Includes reporting tools for event popularity and student participation.

- Technologies Used:
* Built on Node.js using the Express.js framework.
* Uses MySQL database through the mysql2 package.
* Implements JWT for user authentication.
* Tested via Postman API client.

- Setup Instructions:
1. Clone this repository and open it in Visual Studio Code.
2. Run the command below to install all dependencies listed in package.json:
    npm install
3. Create a file named .env in the root directory and add the following (fill in your actual values):
    DB_HOST=localhost
    DB_USER=root
    DB_PASSWORD=your_mysql_password
    DB_NAME=campus_events
    JWT_SECRET=your_secret_key
    PORT=3000
4. Make sure your MySQL server is running, and load the provided database schema.
5. Start the application by running:
    npm run dev
6. Use Postman or another API client to interact with and test the endpoints.

- How to Use:
* New users can sign up and then log in to get a JWT token.
* Include this token in request headers to access protected APIs.
* Admin users can create, update, or delete events.
* Students can register for events, mark attendance, and submit feedback.
* Reports are available through dedicated API calls.

- Assumptions and Choices:
* Each event has a unique ID within the system.
* Data for all colleges is stored in a shared database for easier scalability.
* Sensitive settings like the JWT secret are managed securely using environment variables.

- Personal Notes:
This project was developed with some help from AI tools for brainstorming and coding, but the design decisions and coding are my own. The current version covers the fundamental features but can be improved and extended as needed.